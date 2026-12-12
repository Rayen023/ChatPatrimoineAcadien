"""Load starter and topic-grouped example questions without importing Streamlit."""

import ast
import json
from functools import lru_cache
from typing import Any

from backend.domain.config import FEATURED_SAMPLE_URL, REPO_ROOT
from backend.domain.metadata import build_gallery_item, load_metadata


@lru_cache(maxsize=1)
def get_examples_payload() -> dict[str, Any]:
    """Extract starter examples, topic groups, and featured sample photo."""
    source_path = REPO_ROOT / "sidebar_answers.py"
    tree = ast.parse(source_path.read_text(encoding="utf-8"))

    raw_json = ""
    starter_examples: tuple[tuple[str, int], ...] = ()
    examples_by_topic: dict[str, tuple[int, ...]] = {}

    for node in tree.body:
        if not isinstance(node, ast.Assign) or len(node.targets) != 1:
            continue
        target = node.targets[0]
        if not isinstance(target, ast.Name):
            continue
        if target.id == "french_json_data_string":
            raw_json = ast.literal_eval(node.value)
        elif target.id == "STARTER_EXAMPLES":
            starter_examples = ast.literal_eval(node.value)
        elif target.id == "EXAMPLES_BY_TOPIC":
            examples_by_topic = ast.literal_eval(node.value)

    items = json.loads(raw_json) if raw_json else []

    starters = [
        {"label": label, "question": items[idx]["question"]}
        for label, idx in starter_examples
        if 0 <= idx < len(items)
    ]

    topics = [
        {
            "topic": topic,
            "questions": [
                items[idx]["question"]
                for idx in indices
                if 0 <= idx < len(items)
            ],
        }
        for topic, indices in examples_by_topic.items()
    ]

    sample_item = load_metadata().get(FEATURED_SAMPLE_URL, {})
    featured = build_gallery_item(
        FEATURED_SAMPLE_URL,
        sample_item,
        "direct",
        "Exemple de la collection",
        1,
    )

    return {
        "starters": starters,
        "topics": topics,
        "featured": featured,
    }
