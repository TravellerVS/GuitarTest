# Guitar Listening Test

A static GitHub Pages questionnaire for ten blind A/B/C comparisons. The first five rounds are processed and the next five are direct. Listeners enter their name after voting. The site is tested in Chrome at a phone-sized viewport.

## Prepare the audio

Run the importer with Python 3. Keep the ZIP, answer key, and working directory outside this repository.

```sh
python3 tools/import_audio.py /path/to/source.zip /path/to/private-output --key /path/to/existing-key.xlsx
python3 -m unittest discover -s tests -p 'test_*.py'
```

The importer writes `answer-key.csv` and 30 anonymous `audio/round-NN-X.mp3` files. It preserves the MP3 frames and removes file tags when present. Use the existing Excel workbook when available. An existing output CSV also locks the assignments for repeat imports, so keep a private backup with the source ZIP. Upload only the anonymous MP3s as assets on the GitHub release `audio-v1`. The public site plays the assets directly. Keep the answer key and source ZIP in the owner's private Drive folder.

## Configure voting

In Google Forms, use a separate, single-section ballot receiver with required paragraph fields named Submission ID, Name, and Round 01 through Round 10. Link it to a private Google Sheet via **Responses**. Publish the form for anyone with the link, with email collection, sign-in limits, and respondent summaries disabled. The questionnaire is the link to share with listeners.

Set `formAction` in `config.js` to the form's responder URL with `/viewform` changed to `/formResponse`. Use the corresponding `entry.<number>` fields from the form's prefilled link and keep the rounds in order. Enter the GitHub release download base in `audioBase`. A release used by a published test should keep its audio/letter mapping.

GitHub Pages publishes from the root of `main`; push changes there and check the Pages deployment. No Google Cloud or Apps Script setup is required. The browser submits to Google Forms and can report that answers were sent. View saved responses in the private Google Sheet. Retries keep the same submission ID. The owner-facing **Website responses** tab shows the first ballot for each ID, and Google Forms keeps the raw submissions in its linked tab.
