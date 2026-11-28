# Guitar Listening Test

A static GitHub Pages questionnaire for ten blind A/B/C comparisons. Each of the five clean or distorted riffs appears twice, with the same takes under different letters on the repeat. Listeners can select one or two takes per round or choose a standalone response. They enter their name after voting. The site is tested in mobile Chromium and iPhone WebKit.

## Prepare the audio

Run the importer with Python 3. Keep the ZIP, answer key, and working directory outside this repository.

```sh
python3 tools/import_audio.py /path/to/source.zip /path/to/private-output --key /path/to/existing-key.xlsx
python3 tools/prepare_processed_test.py /path/to/private-output /path/to/processed-output
python3 -m unittest discover -s tests -p 'test_*.py'
```

The importer preserves MP3 frames and removes file tags when present. Use the existing Excel workbook when available. The processed test uses only the processed clips from that import and writes a separate `processed-answer-key.csv` with the two round numbers for each riff. Keep a private backup of both keys so repeat runs preserve the assignments. Upload only the 30 anonymous MP3s as assets on the GitHub release `processed-audio-v2`. Set the public round order in `app.js` to match the output from the preparation command.

## Configure voting

In Google Forms, use a separate, single-section ballot receiver with required paragraph fields named Submission ID, Name, and Round 01 through Round 10. Link it to a private Google Sheet via **Responses**. Publish the form for anyone with the link, with email collection, sign-in limits, and respondent summaries disabled. The questionnaire is the link to share with listeners.

Set `formAction` in `config.js` to the form's responder URL with `/viewform` changed to `/formResponse`. Use the corresponding `entry.<number>` fields from the form's prefilled link and keep the rounds in order. The deployed page reads the clips under `./audio/`. Keep a published release's audio/letter mapping stable.

## Publish

Set the GitHub Pages source to GitHub Actions. On pushes to `main`, the workflow packages the site with the anonymous MP3s from `processed-audio-v2` and the thank-you image from `site-media-v1`. GitHub Pages serves those files at `audio/` and `media/`. For local preview, download the release assets into those directories and serve the checkout over HTTP.

No Google Cloud or Apps Script setup is required. The browser submits to Google Forms and can report that answers were sent. View saved responses in the private Google Sheet. Retries keep the same submission ID. The private **Processed test responses** tab shows one ballot per ID. **Decoded responses** shows the actual tunings and compares the votes for each repeated riff. Matching tuning choices, including identical pairs of tunings, and two **All sound the same** answers count as matches. A pair with an **Other** answer is marked for review. **Website responses** contains the earlier test results.
