# 2027 planner

A day planner in a single file. Open `index.html` in a browser; there is nothing to install.

- Type your day in one sentence (`call Mike at 6:30, gym at 8, send proposal`) and it becomes timed tasks
- Water in litres, habits with streaks, yearly goals, a focus timer and a journal
- Repeating tasks (`gym every Monday at 8`, `pay rent on the 1st of every month`, `swim every Tue and Thu until June`); skip one day or stop them
- Unfinished tasks come back the next day, to move, reschedule or delete
- Week view as a list, by the hour or by month, and a review of the week with three things for the next one

Everything you enter is saved in your own browser. Use Settings > Copy backup to move it to another one.

## Changing it

Edit the files in `src/`, then rebuild `index.html`:

```bash
python3 build.py
```

## Credits

The design is inspired by a planner shown by [@clayton.baryo](https://www.instagram.com/reel/DheM3IwsaO7/) on Instagram; the code here was written from scratch. The backdrop is AI-generated. The font is Google Sans Flex, under the SIL Open Font License (`src/FONT-LICENSE.txt`).
