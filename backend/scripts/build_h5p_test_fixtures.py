#!/usr/bin/env python3
"""Build deterministic, self-contained H5P fixtures for LES CADAS CI.

These are original test content types, not exports from Lumi Desktop.
"""
from __future__ import annotations

import argparse
import json
import zipfile
from pathlib import Path

QUIZ_JS = r"""(function (H5P) {
  'use strict';
  function LesCadasQuiz(params, contentId, extras) {
    H5P.EventDispatcher.call(this);
    this.params = params || {};
    this.contentId = contentId;
    var previousState = extras && extras.previousState;
    if (typeof previousState === 'string') {
      try { previousState = JSON.parse(previousState); } catch (_) { previousState = null; }
    }
    this.$container = H5P.jQuery('<section class="les-cadas-quiz"></section>');
    this.$container.append(H5P.jQuery('<h2></h2>').text(this.params.question || 'Question'));
    var self = this;
    (this.params.answers || []).forEach(function (answer, index) {
      var id = 'lc-' + contentId + '-' + index;
      var $label = H5P.jQuery('<label></label>').attr('for', id);
      var $input = H5P.jQuery('<input type="radio" name="lc-' + contentId + '">').attr('id', id).val(String(index));
      $label.append($input).append(document.createTextNode(answer.text || ''));
      self.$container.append($label);
    });
    if (previousState && Number.isInteger(previousState.selectedAnswer)
      && previousState.selectedAnswer >= 0 && previousState.selectedAnswer < (this.params.answers || []).length) {
      this.$container.find('input[type=radio]').eq(previousState.selectedAnswer).prop('checked', true);
    }
    var $submit = H5P.jQuery('<button type="button">Check answer</button>');
    var $feedback = H5P.jQuery('<p aria-live="polite"></p>');
    $submit.on('click', function () {
      var selected = self.$container.find('input:checked').val();
      if (selected === undefined) { $feedback.text('Choose an answer first.'); return; }
      var correct = Boolean((self.params.answers || [])[Number(selected)].correct);
      var score = correct ? 1 : 0;
      $feedback.text(correct ? 'Correct' : 'Try again');
      self.triggerXAPI('answered', {
        result: {
          score: { scaled: score, raw: score, min: 0, max: 1 },
          success: correct,
          completion: true
        }
      });
      self.trigger('lesCadasResult', { score: score, maxScore: 1, success: correct, completion: true });
    });
    this.$container.append($submit).append($feedback);
  }
  LesCadasQuiz.prototype.getCurrentState = function () {
    var selected = this.$container.find('input[type=radio]:checked').val();
    return selected === undefined ? {} : { selectedAnswer: Number(selected) };
  };
  LesCadasQuiz.prototype = Object.create(H5P.EventDispatcher.prototype);
  LesCadasQuiz.prototype.constructor = LesCadasQuiz;
  LesCadasQuiz.prototype.attach = function ($container) { $container.addClass('h5p-les-cadas-quiz').append(this.$container); };
  H5P.LesCadasQuiz = LesCadasQuiz;
})(H5P);
""".strip()

CSS = ".h5p-les-cadas-quiz{font:1rem/1.5 sans-serif;padding:1rem}.h5p-les-cadas-quiz label{display:block;margin:.5rem 0}.h5p-les-cadas-quiz button{margin-top:.75rem;padding:.5rem 1rem}"
LIBRARY = {
    "title": "LES CADAS Quiz Fixture",
    "machineName": "H5P.LesCadasQuiz",
    "majorVersion": 1,
    "minorVersion": 0,
    "patchVersion": 0,
    "runnable": 1,
    "preloadedJs": [{"path": "js/quiz.js"}],
    "preloadedCss": [{"path": "css/quiz.css"}],
}
SEMANTICS = [
    {"name": "question", "type": "text", "label": "Question"},
    {
        "name": "answers",
        "type": "list",
        "label": "Answers",
        "entity": "answer",
        "min": 2,
        "defaultNum": 3,
        "field": {
            "name": "answer",
            "type": "group",
            "label": "Answer",
            "fields": [
                {"name": "text", "type": "text", "label": "Answer text"},
                {"name": "correct", "type": "boolean", "label": "Correct answer", "default": False},
            ],
        },
    },
]
QUIZZES = [
    {
        "filename": "sd-mathematics.h5p",
        "title": "SD Mathematics — Basic Multiplication",
        "language": "id",
        "question": "Berapakah hasil 6 × 7?",
        "answers": [{"text": "36", "correct": False}, {"text": "42", "correct": True}, {"text": "48", "correct": False}],
    },
    {
        "filename": "smp-english-reading.h5p",
        "title": "SMP English — Reading Comprehension",
        "language": "en",
        "question": "Read: “Mira visits the library every Saturday.” Where does Mira go?",
        "answers": [{"text": "The market", "correct": False}, {"text": "The library", "correct": True}, {"text": "The station", "correct": False}],
    },
]


def write_package(output: Path, definition: dict) -> Path:
    library_dir = "H5P.LesCadasQuiz-1.0"
    manifest = {
        "title": definition["title"],
        "language": definition["language"],
        "mainLibrary": "H5P.LesCadasQuiz",
        "embedTypes": ["div"],
        "preloadedDependencies": [{"machineName": "H5P.LesCadasQuiz", "majorVersion": 1, "minorVersion": 0}],
    }
    content = {"question": definition["question"], "answers": definition["answers"]}
    entries = {
        "h5p.json": json.dumps(manifest, ensure_ascii=False, indent=2),
        "content/content.json": json.dumps(content, ensure_ascii=False, indent=2),
        f"libraries/{library_dir}/library.json": json.dumps(LIBRARY, indent=2),
        f"libraries/{library_dir}/semantics.json": json.dumps(SEMANTICS, indent=2),
        f"libraries/{library_dir}/js/quiz.js": QUIZ_JS,
        f"libraries/{library_dir}/css/quiz.css": CSS,
    }
    destination = output / definition["filename"]
    with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, body in sorted(entries.items()):
            info = zipfile.ZipInfo(name, date_time=(2026, 12, 23, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            archive.writestr(info, body.encode("utf-8"))
    return destination


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--extract-to", type=Path, default=None)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if args.extract_to:
        args.extract_to.mkdir(parents=True, exist_ok=True)
    for definition in QUIZZES:
        package = write_package(args.output, definition)
        print(f"BUILT {package.name} ({package.stat().st_size} bytes)")
        if args.extract_to:
            folder = "sd-mathematics" if definition["filename"].startswith("sd-") else "smp-english"
            destination = args.extract_to / folder
            destination.mkdir(parents=True, exist_ok=True)
            with zipfile.ZipFile(package) as archive:
                archive.extractall(destination)
            print(f"EXTRACTED {folder}")


if __name__ == "__main__":
    main()
