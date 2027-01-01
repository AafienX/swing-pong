# Maata Telugu

A spoken Telugu course that installs on your phone: 16 chapters, 408 words, conversations, a word bank, random quizzes, spaced reviews, verb tables and a script trainer. Plain HTML, CSS and JavaScript, no build step.

- `index.html`: page shell and styles
- `course.js`: all chapters, words, sentences, verbs and letters
- `lib.js`: Telugu script to English letters, loose spelling checks, verb forms
- `app.js`: the interface, quizzes and saving
- `sw.js`: makes it installable and usable offline. Run `node make-sw.mjs` after changing any file.

Progress is saved in the browser and is not in this repository. Word ids depend on position, so only add new words at the end of a chapter's list.

The chapter order draws on [Basic Telugu](https://openbooks.lib.msu.edu/basictelugu/) by Afsar Mohammad and Rajiv Ranjan. Sentences and conversations are original and have not been checked by a native speaker; corrections are welcome. Fonts are Anek Telugu and Baloo Tammudu 2, under the SIL Open Font License.
