# Abdullah Free Library: data guide

The page `#free-library` is built from JSON files in this folder.

- `library.json` : goals -> levels -> resources (what the visitor can pick).
- `stories-basic.json` : the stories of Speaking > Basic level.

## Add a story
Add an object to the `stories` array in `stories-basic.json`:

```json
{
  "id": "basic-001",
  "title":   { "en": "A New Friend", "tr": "Yeni Bir Arkadaş" },
  "summary": { "en": "One-line summary", "tr": "Tek satırlık özet" },
  "minutes": 3,
  "cover": "",
  "audio": "",
  "video": "",
  "parts": [
    { "en": "First sentence(s) of the story.", "tr": "Hikâyenin ilk cümle(ler)i." }
  ],
  "vocab": [
    { "en": "friend", "tr": "arkadaş" }
  ],
  "questions": [
    { "q": "Who is the story about?", "options": ["A friend", "A teacher"], "answer": 0 }
  ]
}
```

`cover`, `audio`, `video`, `vocab` and `questions` are optional (leave out or use empty values).
`id` must be unique. Order in the array is the order on the page.

## Add a new level / goal / resource type
Add it to `library.json`. A resource with `"soon": true` is shown as "coming soon".
Only the `stories` resource type has a page for now.
