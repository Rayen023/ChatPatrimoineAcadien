"""Load starter and topic-grouped example questions without importing Streamlit."""

import ast
import json
from functools import lru_cache
from typing import Any, Literal

from backend.domain.config import FEATURED_SAMPLE_URL, REPO_ROOT
from backend.domain.metadata import build_gallery_item, load_metadata

Language = Literal["fr", "en"]

STARTER_LABELS_EN: dict[int, str] = {
    0: "Caterpillar outbreak",
    11: "Acadieville community centre",
    9: "1968 Visite des quatre",
}

TOPICS_EN: dict[str, str] = {
    "Fêtes et vie quotidienne": "Festivals and daily life",
    "Bâtiments et lieux": "Buildings and places",
    "Éducation et économie": "Education and economy",
    "Associations et événements publics": "Associations and public events",
}

QUESTIONS_EN: dict[int, str] = {
    0: "Can you find photos of the caterpillar outbreak in Adamsville in 1981?",
    1: "Find photos of the Acadieville carnival pageant held between 1975 and 1982.",
    2: "Show photos related to the Blueberry Festival pageant in Acadieville between 1977 and 1980.",
    3: "Find images showing the contests at the Blueberry Festival in Acadieville in 1977.",
    4: "Find images of blueberry picking in Acadieville in 1974.",
    5: "Show images related to weddings or anniversaries in Adamsville between 1976 and 1980.",
    6: "Show me photos related to birthday or anniversary celebrations in Acadieville around 1977-1978.",
    7: "Find images of the spring activities committee in Acadieville in 1978.",
    8: "Find images showing travel activities of the France-Canada Association in 1978-1979.",
    9: "Show me images related to interviews during the 'Visite des quatre' in 1968.",
    10: "Can you find images showing the arrival during the 'Visite des quatre' in 1968?",
    11: "Find photos of the interior of the Acadieville community centre from 1976.",
    12: "Show exterior views of the community centre in Acadieville from 1976.",
    13: "Can you find photos related to the parish anniversary ceremony in Acadieville in 1971?",
    14: "Can you find photos showing receptions held by the France-Canada Association in 1980?",
    15: "Show me images related to scholarship research at the University of Southwestern Louisiana in 1969.",
    16: "Find photos of the executive of the Association des écrivains acadiens between 1979 and 1982.",
    17: "Find photos showing gift presentations by the France-Canada Association in 1976.",
    18: "Show me images related to book presentations by the France-Canada Association between 1976 and 1982.",
    19: "Show photos of school savings bank activities by the Caisse populaire in Acadieville in 1972.",
    20: "Find photos showing plaque presentations by the Caisse populaire in Acadieville between 1972 and 1978.",
    21: "Find photos of delegates at the Biennale in Acadia in 1977.",
    22: "Show images from the 1980 international conference on French-speaking ethnic communities held in Acadia.",
    23: "Are there photos of the FFHQ press conferences from 1979?",
    24: "Find images related to the Société Nationale des Acadiens (SNA) symposium in 1982.",
    25: "Show undated photos of the SNA board of directors.",
    26: "Find photos of the SNA annual meetings in 1971.",
    27: "Show undated images related to SNA/SONA presentations.",
    28: "Show undated images of the exterior of the convent in Acadieville.",
    29: "Find undated photos of the exterior of the presbytery in Acadieville.",
    30: "Show images related to the board of directors of the France-Canada Association around 1978-1980.",
}


@lru_cache(maxsize=2)
def get_examples_payload(lang: Language = "fr") -> dict[str, Any]:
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
    use_en = lang == "en"

    def _question_text(idx: int) -> str:
        if use_en and idx in QUESTIONS_EN:
            return QUESTIONS_EN[idx]
        return items[idx]["question"]

    starters = [
        {
            "label": STARTER_LABELS_EN.get(idx, label) if use_en else label,
            "question": _question_text(idx),
        }
        for label, idx in starter_examples
        if 0 <= idx < len(items)
    ]

    topics = [
        {
            "topic": TOPICS_EN.get(topic, topic) if use_en else topic,
            "questions": [
                _question_text(idx)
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
        "Collection sample" if use_en else "Exemple de la collection",
        1,
    )

    return {
        "starters": starters,
        "topics": topics,
        "featured": featured,
    }
