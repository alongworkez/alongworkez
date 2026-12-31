# The site and the README

One set of JSON files feeds both the profile README and the website.

| Path | Holds |
| --- | --- |
| `frontend/data/profile.json` | Name, introduction, likes, loop, strengths, habits, principles, links and colours |
| `frontend/data/fields.json` | One record per field of work, in display order |
| `frontend/data/interface.json` | Headings, buttons and level names |
| `frontend/js/source.js` | The only file that knows where the data comes from |
| `frontend/js/scene.js` | The masthead, shared by the page and the README image |
| `frontend/js/lettering.js` | Outlines of the names, written by `tools/outline.py` |
| `frontend/js/glyphs.js` | One drawing per field of work, named by its `id` |
| `tools/build.mjs` | Writes the README, its images, the favicon, `theme.css` and the page head |

## Change something

1. Edit a file in `frontend/data/`.
2. Run `node tools/build.mjs`. It needs Node.js and no packages.
3. Commit the JSON together with the files it wrote.

`README.md`, `assets/`, `frontend/favicon.svg` and `frontend/css/theme.css` are written by the build, so an edit
made there by hand is lost. A new field needs a drawing with its `id` in `glyphs.js`. A new
name needs an outline: see the top of `tools/outline.py`.

## See it locally

```bash
python -m http.server 4173 --directory frontend
```

Open <http://localhost:4173>. The page reads its data with `fetch`, so opening `index.html` from disk does not work.

## Branches

| Branch | Holds |
| --- | --- |
| `main` | The default branch. It starts with the Pages workflow only and receives the profile by merge |
| `alongworkez` | The profile, the site and the shared code |
| `orias` | The same person under the studio name, with its own colours. Same code, different data |

Change the code on `alongworkez`, then merge it into `orias` and run the build there. Keep the data of `orias` on its
own branch. To show the profile on `main`:

```bash
git switch main
git merge alongworkez
```

Do not merge `orias` into `main` the same way: its name and colours would replace the profile. Add `--no-ff -s ours` to
record its history and keep the content of `main`.

## Publish

GitHub shows the README on the profile only when the repository has exactly the same name as the account, is public,
and has the README on its default branch.

1. Push `main` first, so that it becomes the default, then `alongworkez` and `orias`.
2. In Settings, Pages, choose **GitHub Actions** as the source.
3. Run the **Pages** workflow from the Actions tab.

The workflow lives on `main` because GitHub lets only the default branch deploy. It takes the site from `alongworkez`
for the root and from `orias` for `/orias/`. Run it by hand after a push to either of them. It also runs by itself
when a change to `frontend/` reaches `main`.

## Move to a server

`source.js` asks for `profile`, `fields` and `interface`. Serve the same three shapes from an API, then change `base`
and `suffix` in that file. Nothing else in the page depends on the files. Colours are the exception: they are written
into `theme.css` at build time, so that the first paint already has them.
