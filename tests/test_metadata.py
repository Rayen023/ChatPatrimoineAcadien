"""Unit tests for archive image URL validation and response parsing."""

from backend.domain.metadata import is_archive_image, parse_archive_response


def test_is_archive_image():
    assert is_archive_image(
        "https://pub-740e51598e1f42819ec53c13af8c4f0b.r2.dev/images/E-00175.jpg"
    )
    assert not is_archive_image("https://example.com/images/E-00175.jpg")
    assert not is_archive_image(
        "https://pub-740e51598e1f42819ec53c13af8c4f0b.r2.dev/images/E-00175.png"
    )


def test_parse_archive_response_filters_unverified_urls():
    url1 = "https://pub-740e51598e1f42819ec53c13af8c4f0b.r2.dev/images/E-00175.jpg"
    url2 = "https://pub-740e51598e1f42819ec53c13af8c4f0b.r2.dev/images/E-99999.jpg"
    content = (
        "Voici une photo.\n"
        f"[[DIRECT | {url1}]]\n"
        f"[[RELATED | {url2} | Année différente]]\n"
    )
    prose, photos = parse_archive_response(content, verified_urls={url1})
    assert prose == "Voici une photo."
    assert list(photos.keys()) == [url1]
    assert photos[url1][0] == "direct"
