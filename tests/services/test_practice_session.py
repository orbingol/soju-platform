# SPDX-License-Identifier: BSD-3-Clause
"""Practice session JSON parsing."""

from __future__ import annotations

import json

import pytest

from soju.backend.services.practice_session import PracticeSessionParseError, parse_practice_session_json


def test_drops_vocabulary_candidate_with_empty_english() -> None:
    raw = {
        "sentences": [{"hangul": "커피 주세요", "english": "Coffee, please"}],
        "vocabulary_candidates": [
            {"hangul": "커피", "english": "coffee"},
            {"hangul": "메뉴", "english": "menu"},
            {"hangul": "계산", "english": ""},
        ],
    }
    session = parse_practice_session_json(json.dumps(raw))
    assert session["sentences"] == [{"hangul": "커피 주세요", "english": "Coffee, please"}]
    assert session["vocabulary_candidates"] == [
        {"hangul": "커피", "english": "coffee"},
        {"hangul": "메뉴", "english": "menu"},
    ]


def test_accepts_nested_or_alternate_gloss() -> None:
    raw = {
        "vocabulary_candidates": [
            {"hangul": "학교", "english": {"text": "school"}},
            {"korean": "병원", "meaning": "hospital"},
            {"hangul": "약국", "english": ["pharmacy", "drugstore"]},
        ]
    }
    session = parse_practice_session_json(json.dumps(raw))
    assert session["vocabulary_candidates"] == [
        {"hangul": "학교", "english": "school"},
        {"hangul": "병원", "english": "hospital"},
        {"hangul": "약국", "english": "pharmacy; drugstore"},
    ]


def test_vocabulary_only_with_no_gloss_is_an_error() -> None:
    raw = {"vocabulary_candidates": [{"hangul": "학교", "english": ""}]}
    with pytest.raises(PracticeSessionParseError, match="both hangul and english"):
        parse_practice_session_json(json.dumps(raw))
