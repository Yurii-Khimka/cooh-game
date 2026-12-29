# COOH — Decisions
_The memory of the project. Append only. Read it before you assume an answer._

- **Decisions** — what is decided, when, and in the owner's words.
- **Dropped** — changed or removed ideas, with the reason. A decision is never deleted; it moves there.
- **Open questions** are not here. They live in `discovering/09_OPEN_QUESTIONS.md`.

Status: `CONFIRMED` (the owner said it) · `PROPOSED` (waits for the owner or the Planner).

This file records *that* something was decided. The details live in `discovering/`.

"Start brief" = the owner's prompt for the first session, 2026-12-25. "GDD" = the game concept document (link in `discovering/README.md`).

---

## Decisions

### D-01 · The game and its goal — `CONFIRMED` (GDD)
A calm online browser game: atom → molecule → amino acid → organelle → cell → organism.
**Owner:** «Глобальна мета — найвитриваліший організм у Всесвіті.»
**Details:** `discovering/01_CONCEPT.md`

### D-02 · The prototype is the standard for look and feel — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Власник повністю затвердив його UI і відчуття. Нова гра має виглядати й рухатися так само. Прототип — еталон для дизайну, але не основа для коду: справжню гру пишемо заново на TypeScript + PixiJS.»
**Details:** `discovering/07_UI_UX.md`

### D-03 · TypeScript + PixiJS — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Стек (вирішено): TypeScript + PixiJS.»
**Details:** `discovering/08_TECH.md`

### D-04 · Online only; donations give no advantage — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Тільки онлайн: реєстрація і гра в браузері. Є кнопка донату (лише підтримка або косметика, без переваг у грі).»

### D-05 · Version plan v0.1 → v1.0 — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «v0.1 — один гравець до клітини + бої клітин з NPC; v0.2 — карта з шестикутними секторами і справжні гравці; v0.3 — бої клітин між гравцями; v1.0 — організми. Геном організму зберігається в базі для майбутнього PvP.»
**Details:** `discovering/08_TECH.md` → *Version plan*. What else is in v0.1: D-17.

### D-06 · The team and the way of working — `CONFIRMED` 2026-12-25 (start brief)
Planner, Game Designer, Developer and QA, as in the owner's farnel and my-portfolio projects.
**Owner:** «зливає PR лише після «так» власника. Developer ніколи не зливає.»
**Details:** `CLAUDE.md` and the role files.

### D-07 · The water is alive — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Інші атоми й амінокислоти живуть у воді: вилітають за екран і повертаються, не відбиваються від країв.»
**Details:** `discovering/03_MECHANICS.md` → *The living water*

### D-08 · Amino acids form in the water and push the player away — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Амінокислоти рідко утворюються у воді самі. Поки гравець не амінокислота, вони його відштовхують і можуть вибити атом.»
**Details:** `discovering/03_MECHANICS.md` → *Meeting an amino acid*

### D-09 · An amino acid joins only amino acids — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Після утворення амінокислоти гравець — лише вона (зайві атоми відлітають); далі з'єднується тільки з іншими амінокислотами.»
**Details:** `discovering/02_STAGES.md`

### D-10 · Only real molecules — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «гравець збирає тільки справжні сполуки (H₂O, CO₂, NH₃, CH₄, гліцин…), не випадкові набори атомів. Візуально гра розрізняє лише атом, молекулу й амінокислоту; окремий дизайн мають органела, клітина, організм.»
**Details:** `discovering/03_MECHANICS.md` → *Real molecules only*; `discovering/02_STAGES.md` → *How stages look*

### D-11 · Protection from dead ends — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «чужий атом може вибити атом гравця або стати на його місце (вуглець вибиває водень), тож до амінокислоти можна дійти завжди.»
**Details:** `discovering/03_MECHANICS.md` → *Protection from dead ends*

### D-12 · Adaptation is very small — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «Адаптація після бою — дуже мала (~0.01) до параметра, де суперник був найсильнішим.»
**Details:** `discovering/04_COMBAT.md`. The exact value is open: Q-04.

### D-13 · Balance target: first cell in about 20 hours — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «перша клітина приблизно за 20 годин гри (≈ тиждень по 2–4 години). Будь-яка зміна балансу — через Game Designer і 06_ENERGY_MATH.md.»

### D-14 · "Start again" clears everything — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «кнопка «почати заново» має повністю скидати стан (у прототипі була помилка, коли старий стан не скидався).»
**Details:** `discovering/08_TECH.md` → *Saving and starting again*

### D-15 · Performance in place of SEO — `CONFIRMED` 2026-12-25 (start brief)
**Owner:** «стабільні 60 FPS на середньому ноутбуці; бюджет розміру збірки й часу першого завантаження (цифри запропонує Planner); жодних витоків пам'яті за 30 хвилин гри.»

### D-16 · Vite as the build tool — `PROPOSED` 2026-12-25 (start brief)
**Owner:** «Збірка — Vite (пропозиція, підтвердь у Планера).» Waits for the Planner, before task 1.1.

### D-17 · v0.1 has sign-up and a donate button, no map — `CONFIRMED` 2026-12-25
**Owner:** «там має бути реєстрація, донат. Карти не потрібно.»
**Means:** the player signs up, so progress is saved in the account and v0.1 needs a server. No sectors, no sector bonus. The owner said "version 1.0"; it was the answer to a question about v0.1.
**Details:** `discovering/08_TECH.md` → *Version plan*

### D-18 · Balance numbers for the first cell — `CONFIRMED` 2026-12-25
**Owner:** «потрібно зробити так, щоб баланс сходився з ціллю.»
**Means:** 3 organelles of 10 amino acids; higher join price; amino acids and organelles give income. A typical player gets the first cell in about 19 hours. **Owner:** «Так, затверди.»
**Details:** `discovering/06_ENERGY_MATH.md` → *Balance for v0.1*

### D-19 · Motion feels the same on every screen — `CONFIRMED` 2026-12-25
**Owner:** «треба зробити, щоб був однаковий» (understood as the answer about motion on 60 and 120 Hz screens).
**Details:** `discovering/03_MECHANICS.md` → *Control*

### D-20 · v0.1 ends with an organism; no fights yet — `CONFIRMED` 2026-12-25
**Owner:** «Версія 0.1 – це ми просто можемо нагенерувати за кілька місяців собі кілька організмів, і вони будуть додаватися в нашу таблицю… з різними характеристиками.» «пізніше додамо можливість між організмами битися.»
**Changes:** D-05. Cell fights with NPCs are gone (X-03).
**Details:** `discovering/08_TECH.md` → *Version plan*

### D-21 · A game to relax — `CONFIRMED` 2026-12-25
**Owner:** «Будемо позиціонувати цю гру як гру для розслаблення, яка допоможе сфокусуватися і відволіктися.»
**Details:** `discovering/01_CONCEPT.md`

### D-22 · Random, abstract organisms and a collection — `CONFIRMED` 2026-12-25
**Owner:** «Організм ми будемо генерувати рандомно. І це має бути не щось схоже там на людину з очима… кожен користувач буде собі в базу додавати всі свої організми.» In v0.1 the organelle and the cell look the same for everyone.
**Details:** `discovering/11_ORGANISMS.md`

### D-23 · Fight rules and the planet are laid down now, hidden — `CONFIRMED` 2026-12-25
**Owner:** «Тому відразу треба буде закласти механіку битв… рандом плюс характеристики.» «архітектурно треба закласти, що у нас буде деяка планета з деякими територіями у вигляді шестигранників… Ми просто можемо цього не показувати, але закріплювати.»
**Details:** `discovering/04_COMBAT.md`, `discovering/05_WORLD_MAP.md`

### D-24 · The interface gets a new, unified look — `CONFIRMED` 2026-12-25
**Owner:** «фон, самі атоми, молекули, поки що все добре виглядає… Це все потрібно якось зробити більш гарніше, і щоб сповіщення ще у нас мають бути в інтерфейсі… Все має бути в одному стилі.»
**Changes:** D-02, only for the interface. The water, atoms, molecules and motion stay as in the prototype.
**Details:** `discovering/07_UI_UX.md` → *Interface v1*

### D-25 · The molecule matrix — `CONFIRMED` 2026-12-25
43 real entries; a new atom can take the place of another; from every entry there is a way to glycine. `discovering/10_MOLECULES.md`

### D-26 · Concept v1 — `CONFIRMED` 2026-12-25
The look of the organelle, cell and organism; the interface and notifications; the fight formula; three cells in an organism; a planet of 2,562 sectors. `docs/research/concepts-v1/index.html`

### D-27 · Any amino acid that can be built is the goal — `CONFIRMED` 2026-12-25
**Owner:** «не обов'язково до гліцину, там же ж цих амінокислот багато, до будь-якого з них. В ідеалі, якщо це реально.»
**Result:** glycine, alanine and serine are real goals. The other 17 are too big or need sulphur; they join the chain ready-made.
**Changes:** D-25. The matrix now has 105 entries, still without dead ends.
**Details:** `discovering/10_MOLECULES.md`

### D-28 · A random start: oxygen, carbon or hydrogen — `CONFIRMED` 2026-12-25
**Owner:** «Давай рандомно. Кисень, вуглець або водень.»

### D-29 · The first organism is unique — `CONFIRMED` 2026-12-25
**Owner:** «Ну, давай унікальний.»

### D-30 · Ten variants of each form, chosen at random — `CONFIRMED` 2026-12-25
**Owner asked:** «Можеш нагенерувати ще для кілька варіантів, хоча б 10 для органели, для клітин і для організмів.»
**Details:** `discovering/11_ORGANISMS.md`, `docs/research/concepts-v1/index.html` → *Каталог*
**Then:** «Так, зроби випадковими.»
**Changes:** D-22. The organelle and the cell are no longer the same for everyone.

### D-31 · Full screen — `CONFIRMED` 2026-12-25
**Owner:** «додай можливість зробити в повноекранному режимі. Тобто, щоб не було видно браузера.»
**Details:** `discovering/07_UI_UX.md` → *Interface v1*

### D-32 · The game is in English — `CONFIRMED` 2026-12-25
**Owner:** «Мова має бути англійська.»

### D-33 · No phones in v0.1 — `CONFIRMED` 2026-12-25
**Owner:** «для телефону поки не робимо.»

### D-34 · The first version lives on GitHub Pages; the repository becomes public — `CONFIRMED` 2026-12-25
**Owner:** «Давай першу версію запускати на GitHub Pages.» «зробимо публічним»
**Why public:** on a free account GitHub Pages works only with a public repository.
**Details:** `discovering/08_TECH.md` → *Hosting*

### D-35 · Vite, the architecture and the size budget — `CONFIRMED` 2026-12-25
**Owner:** «Все інше погоджуюсь з тобою.» The size limit (350 KB gzip) is set by the Planner.
**Changes:** D-16 is confirmed.

### D-36 · Life in the water must not break the balance — `CONFIRMED` 2026-12-25
**Owner:** «Так, зливай» (after both numbers were named in the question).
**Why:** with the prototype's numbers an amino acid pushed the player about once a minute and knocked out atoms faster than the player could join them. A bot that never steps aside often had no amino acid after 15 hours. Molecules did the opposite: with the prototype's numbers a player reached the amino acid in half an hour.
**Means:** an amino acid knocks out an atom only when the player steers into it, with a chance of 10% (was 25%, always). A new molecule comes about every 8 minutes (was about every 20 seconds later in the game).
**Details:** `discovering/03_MECHANICS.md`, `discovering/06_ENERGY_MATH.md` → *Molecules in the water*

### D-37 · Quiet ambient music — `CONFIRMED` 2026-12-25
**Owner:** «можеш додати якусь ambient музику, типу як Solar Fields. Таку легеньку, приємну. На фоні, щоб грала»
**Means:** our own music, written by the game while it plays. Solar Fields is only an example of the mood; nothing is taken from it. The sound of water stays.
**Details:** `discovering/07_UI_UX.md` → *Sound*

### D-38 · Four organelles — `CONFIRMED` 2026-12-25
**Owner:** «роби 4 типи органел за цією пропозицією.»
**Means:** the most common amino acid of the chain decides the organelle. Q-02 is closed. The size of each extra came from a simulation; the owner approved the numbers («Так, зливай»).
**Details:** `discovering/02_STAGES.md` → *Organelles*, `discovering/06_ENERGY_MATH.md` → *Organelles*

### D-39 · The creature also grows when the player does nothing — `CONFIRMED` 2026-12-25
**Owner:** «якщо користувач не чіпає гру, то там так само відбувається процес, просто набагато повільніше.» «Там сповільнення має бути, мабуть, в 2-3 рази щонайменше.»
**Why:** atoms swam away from a resting player even more strongly than from a hunting one. About one untouched game in seven never reached the amino acid.
**Means:** a calm way: 2–3 times slower than play. The owner approved the numbers («Так, зливай і роби»). Growth while the game is closed: D-40.
**Details:** `discovering/03_MECHANICS.md` → *The calm way*, `discovering/06_ENERGY_MATH.md` → *The calm way*

### D-40 · The creature lives on while the game is closed — `CONFIRMED` 2026-12-26
**Owner:** «він може, умовно, прийти через тиждень, у нього вже буде якийсь процес.» «Так, зливай і роби» (after the proposal: a day is about an hour of play, a week about one organelle, never more than one, big changes wait).
**Means:** Q-13 is closed.
**Details:** `discovering/03_MECHANICS.md` → *While the game is closed*

### D-41 · The space grows up with the player — `CONFIRMED` 2026-12-26
**Owner:** «чим вище в мене рівень, тим вищий рівень навколишнього середовища.» «Правильні атоми об'єднуються, не які попало» «вони можуть взяти тільки найнеобхідніші матеріали… все інше по сторонам розлітається. Коротше, максимальна реальність.»
**Why:** an amino acid was born from any two atoms at once, and there were almost no molecules.
**Means:** the space builds everything step by step, by the table of real molecules and at about the player's pace. Proteins and organelles swim in it and can join the player; an organelle does it rarely, and two of a kind never. A scale shows the three ways to a cell. The numbers come from a simulation; the owner approved them («Так, зливай»).
**Details:** `discovering/03_MECHANICS.md` → *The space grows up*, *Ways to collect a cell*

### D-42 · The cell copies itself — `CONFIRMED` 2026-12-26, numbers `PROPOSED`
**Owner:** the cell takes in atoms, molecules, amino acids, proteins and organelles to copy itself and divides several times, until the first organism.
**Means:** it replaces "three cells, each from one atom". Two divisions and four cells are the Planner's proposal, so the way to the organism stays about 60 hours. Cells in the space may join the player's cells with a small chance, or eat one of them if there are at least two. **Losing is never death.**
**Details:** `discovering/02_STAGES.md`, `discovering/06_ENERGY_MATH.md` → *From cell to organism*

### D-43 · Two paces: Normal and Real — `CONFIRMED` 2026-12-26, for the end of v0.1
**Replaced by D-56.**
**Owner:** «Нормальний – це тиждень, а реальний – це місяць до першого організму. Але добре, це ми залишимо, ну, типу, в кінці додамо. Поки що давай з таким темпом робити, як зараз є.»

---

### D-44 · Rules of the cell — `CONFIRMED` 2026-12-26
**Owner:** «Так, роби клітину» (after five rules: birth, feeding, other cells, joining or losing cells only with division, Strength).
**Means:** Strength is 10 for each different kind of organelle. It is only kept for now; fights come later. The numbers come from a simulation and wait for the owner's play test.
**Details:** `discovering/03_MECHANICS.md` → *The cell*, *Other cells*

### D-45 · The membrane lets in only a part — `CONFIRMED` 2026-12-26
**Owner:** «клітина не може все жерти» · «своє приймається краще. Це мені дуже подобається»
**Means:** everything that touches the cell holds on to the membrane, then dives in or swims away. The bigger it is, the smaller the chance. What the cell knows from its own organelles has a better chance. Tries are cheap.
**Replaces:** the first version of 1.16, where the chosen food always got in.
**Details:** `discovering/03_MECHANICS.md` → *The cell*

### D-46 · Rules of division — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «Так, роби поділ» (after four rules: 1 → 2 for 30 amino acids, 2 → 4 for 60; another cell can join two or more; it can rarely eat one of them, never the last).
**Means:** every cell collects for its own copy, so three cells need 30. Four cells are complete: nobody joins them or takes one.
**Details:** `discovering/03_MECHANICS.md` → *Division*, *Other cells*

### D-47 · The organism — `CONFIRMED` 2026-12-26
**Owner:** «Да, я погоджуюсь. Організм роби.»
**Means:** four cells become one body by themselves. Its form is random, from ten families. Its colour comes from its organelles, and so does the colour of a cell. It has a name, stays on the screen and collects energy. A new creature begins only when the player wants.
**Instead of:** random colours (before) and 100 points of parameters (dropped by D-48).
**Details:** `discovering/11_ORGANISMS.md`

### D-48 · Evolution, not fights; energy decides — direction `CONFIRMED` 2026-12-26, rules are open
**Owner:** «Як такої бойової механіки не буде, просто іноді одні клітини або організми будуть стикатися з іншими.» · «Енергія все вирішує в цій грі.» · «Завжди має бути фактор рандому.»
**Means:** no attack and no strength as parameters. The energy on a screen is limited and is shared with a guest. The two can hold on to each other, and one pushes the other away. More energy means a better chance, never 100%. Every thing has its own energy. A mutation gives more room for it. The player may choose one of three ways: collect faster, hold more, lose less.
**Not decided:** the numbers and the exact rules (`09_OPEN_QUESTIONS.md` → Q-15). For v0.2.

### D-49 · New look of divided cells and organisms — `CONFIRMED` 2026-12-26
**Owner:** «Давай усі 14 використаємо, щоб вони рандомно з'являлися.» · «Ну, а ці, які зараз у грі, приберемо.» · «Якось поєднати, щоб логіка була. А дизайн сам взагалі топ.»
**Means:** divided cells press against each other like bricks, stand like an embryo in a clear shell, or make a thread. The way they stand decides the group of the organism. Two long forms were added for the thread, as the owner asked.
**Replaces:** the ten families of D-47 and the round cells of 1.17. The look of a single cell stays.
**Our choice, not the owner's words:** an embryo always becomes a ball of life. The owner said it fits the jelly too.
**Details:** `discovering/11_ORGANISMS.md` → *The look*, *Divided cells*

### D-50 · An organism eats — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «Організм вже теж має харчуватися чимось.» · «Клітини кольору організм може поїдати ті клітини, які його кольору. Якщо він буде поїдати ті, які не його кольору, він буде втрачати енергію. Але їсти клітини можна тільки, якщо ти прямо вказав ловити клітину.» · «Загалом клітини від організму тікають.»
**Means:** food becomes energy; food of its colour gives twice as much. Cells flee; a cell of its colour gives energy, another one takes some. The amount is luck.
**For v0.2:** without its loved food an organism collects slower, but never less than a half. No minus: the game is for relaxing.
**Also:** divided cells and organisms are 15% smaller, because they took too much of the screen.
**Details:** `discovering/03_MECHANICS.md` → *The food of an organism*

### D-51 · Three tracks, and music apart from sound — `CONFIRMED` 2026-12-26
**Owner:** «Треба додати 3 різних мотиви треків. Оцей він такий більше космічний, другий якийсь більше морський, і третій для медитації, щось таке східне.» · «Можливість перемикатися між цими композиціями або вимикати музику, але не вимикати звук. У нас має бути в довідці так само гарячі клавіші.»
**Means:** space, sea, quiet garden, or no music. A button and the key M. The help card shows all keys.
**Details:** `discovering/07_UI_UX.md` → *Sound*, *Keys*

### D-52 · Anabiosis — `CONFIRMED` 2026-12-26
**Owner:** «Коли воно в сплячку впадає при поганих умовах, воно виживає абсолютно, але не приймає енергії, але споживає дуже повільно. Або взагалі не споживає.» · «Так, роби анабіоз.»
**Means:** a creature that is put aside sleeps in a shell. A cell and an organism spend 1% of their energy a day, and nothing after a half. It never dies and wakes up as it was. One card shows all creatures: this is also the collection.
**For v0.2:** a creature that loses almost all energy to a guest may fall into anabiosis by itself. Losing means sleep, not death.
**Added by the owner the same day:** every new game is kept in the list, also one atom. Later one start screen shows all creatures (1.33).
**Answers:** the main part of Q-14.
**Not decided:** one diary for all creatures or one for each. For now each creature keeps its own. The owner wants to think about the interface of the diary separately.
**Details:** `discovering/03_MECHANICS.md` → *Anabiosis*

### D-53 · One button, one screen, a journal in place of the diary — `CONFIRMED` 2026-12-26
**Owner:** «Дуже багато кнопок на екрані. І щоденника я не бачу сенсу на даний момент.» · «Мені подобається найпростіший цей варіант, де у тебе справа кружечок великий.» · «Усі істоти, мені подобається варіант 2В. І скролиться він може.» · «Журнал істоти, мені подобається 3А.»
**Means:** seven buttons became one: the picture of the creature. Behind it are all creatures, a new game and the settings. Each creature has its own journal. A notice comes before a creature falls asleep.
**Second choice, if one button is not clear enough:** two small buttons, creatures and a menu.
**Answers:** Q-14: a journal for each creature.
**Details:** `discovering/07_UI_UX.md` → *Your creatures*

### D-54 · The time away is shown, not told — `CONFIRMED` 2026-12-26
**Owner:** «Ми маємо показати йому той стан, в якому він залишив гру, і показуємо анімацію, як одну, а потім іншу. Щоб користувач не пропустив оцей момент дофаміну.»
**Details:** `discovering/07_UI_UX.md` → *While you were away*

### D-55 · The help shows pictures of the player's stage — `CONFIRMED` 2026-12-26
**Owner:** «Давай варіант А, але перебери з нього спочатку нову гру. Вона має бути на іншому екрані, це просто довідка.»
**Means:** three small moving pictures for each stage in place of 17 rules. "Start again" left the help and is now in the journal of the present creature.
**Not chosen:** notes on top of the live game; a story with one big picture at a time.
**Left out of the help:** the creature grows by itself, the space grows up, what decides the form of an organism.
**Details:** `discovering/07_UI_UX.md` → *Help*

### D-56 · One pace: a month to the first organism — `CONFIRMED` 2026-12-26
**Owner:** «поки що лишаємо один темп реальний, тобто місяць.» «Темп робимо real. Все інше потім.»
**Means:** it replaces D-43: there is no Normal pace. The Planner's proposal: the month is for a player who plays an hour a day. Joining an amino acid costs 3,600 in place of 1,800. For a cell everything but an atom costs three times more, and it grows two times faster while the game is closed.
**Also asked for later:** a secret code or key combination that makes an amino acid, a protein, an organelle, a cell or an organism at once. Sign-up, then the donate button, then the last check come at the end.
**Details:** `discovering/06_ENERGY_MATH.md` → *Balance target*

### D-57 · A golden spark is a surprise — `CONFIRMED` 2026-12-26
**Owner:** «я б додав тут рандом - причому іноді може випасти і екстра висока іскра, ми ніяк її не підсвічуємо, але загалом в середньому 40»
**Means:** a spark gives 15–55; one in 50 gives 190–380. On average 40, as before. Nothing shows a rare one before the catch.

### D-58 · The game opens without the internet — `CONFIRMED` 2026-12-26
**Owner:** «ой офлайн» · «так, це було б чудово» (after the proposal: after the first visit the game opens with no network).
**Details:** `discovering/08_TECH.md` → *Without the internet*

### D-59 · The secret door — `CONFIRMED` 2026-12-26
**Owner:** «потрібен якийсь код, завдяки яким ти обираєш етап, як у довідці, наприклад, і обираєш саме вигляд сутності на цьому етапі.» «код має бути досить непередбачуваним»
**Means:** one code opens a page with stages and forms, in place of a code for each stage (D-56). The Planner's proposal: the present creature falls asleep and is never lost (replaced by D-61); the public project keeps only a print of the code.
**Details:** `discovering/03_MECHANICS.md` → *The secret door*

### D-60 · The water behind the secret door has the level of the creature — `CONFIRMED` 2026-12-26
**Owner:** «якщо я ввів чит код, то потрібно додати відповідні рівні сутностей у воді»
**Details:** `discovering/03_MECHANICS.md` → *The secret door*

### D-61 · The secret door works inside the present game — `CONFIRMED` 2026-12-26
**Owner:** «треба щоб він з'являвся у нинішній грі. Якщо я захочу нову гру я створю нову і введу чит там»
**Means:** the present creature turns into the chosen one and is not put to sleep, also when it is an organism.
**Details:** `discovering/03_MECHANICS.md` → *The secret door*

### D-62 · A creature from the secret door begins with 20% of energy — `CONFIRMED` 2026-12-26
**Owner:** «коли я читом додав собі організм чи іншу сутність його енергія має накопичуватись з 20%»
**Details:** `discovering/03_MECHANICS.md` → *The secret door*

### D-63 · Everything with a database and a server comes later — `CONFIRMED` 2026-12-26
**Owner:** «все що пов'язано з базою і сервером - це пізніше»
**Means:** sign-up, saving in an account and the donate button wait. The server is not chosen. Progress stays in the browser of the player. The Planner's advice for that time: Supabase, optional sign-in with Google.

### D-64 · Sixteen very rare organisms — `CONFIRMED` 2026-12-26
**Owner:** «Рідкісні організми» · «а давай зробимо щось типу тихоходок і інших мікроорганізмів» · «Як вони з'являються: три способи - варіант В» · «Усі перші малюнки»
**Means:** luck (1 in 25) and an own way of each form (1 in 4). Dark shapes with clues in *Your creatures*. Some of them look like real small life, always without eyes; the word "virus" stays out of the game (X-01). The clues and the exact ways are the Planner's proposal.
**Details:** `discovering/11_ORGANISMS.md` → *Very rare organisms*

### D-65 · Three really different tracks — `CONFIRMED` 2026-12-26
**Owner:** «щодо треків 3 різних, вони дуже схожі між собою.» · «Quiet Garden. Вона має бути ще легкою … Відчувається там напруга, а там має бути щось максимально легке.» · «Space лише таким, як є, а усі інші трошки допрацюй.»
**Means:** *Space* stays. *Quiet garden* is a light piano without the drone, the bowls and the Japanese scale of D-51. *Sea* is a rocking guitar with surf.
**Details:** `discovering/07_UI_UX.md` → *Sound*

### D-66 · Organisms are smaller — `CONFIRMED` 2026-12-26
**Owner:** «я би зробив ці організми трошки меншими, бо вони занадто великі.» · «Я би їх, мабуть, зменшив в половину. Може, трошки менше. Подумай, який варіант буде найкраще.»
**Means:** 64% of the old size (radius 90, not 140). At a half an organism would be as small as an amino acid. The cells that it catches are smaller in the same way.

### D-67 · No map — `CONFIRMED` 2026-12-26
**Owner:** «Я думаю, ми від карти відмовимося зрештою, бо вона ускладнює гру, а гра має бути ламповою. Справжні гравці, да, це вже наступний етап. І донат – це коли буде готовий сервер.»
**Means:** no sectors, no moving between them, no eviction. v0.2 is the life of an organism, without a server. Real players, sign-up and the donate button come after it.
**Replaces:** the map in the version plan. Dropped: X-04.

### D-68 · Evolution never ends and never harms — `CONFIRMED` 2026-12-26, the exact rules are open
**Owner:** «Еволюцію, да, давай додамо» · «так, вона нескінченна» · «невдалим може бути, умовно кажучи, поглинання іншими організмами. В тому плані, що інший організм може забрати енергію. Або ж забирати половину ресурсів в воді на екрані.»
**Means:** no bad mutations. What can go badly is a meeting: another organism takes energy, or takes half of what swims on the screen.
**Proposal of the rules:** `docs/plans/evolution.md`, waits for the owner.

### D-69 · The sea stays behind the music — `CONFIRMED` 2026-12-26
**Owner:** «Їх треба на 30% менше зробити, щоб на передньому фоні була саме музика. І на задньому фоні десь там, якби, наче море було.»
**Means:** in the track *Sea* the waves, the foam and the water of the game are 30% quieter. The guitar and the marimba stay as they were.

### D-70 · The big world — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «немає органел, немає клітин … Немає, знову ж таки, організмів.» · «нам треба створити видимість величезного світу, нескінченного» · «відчуття, що ми кожен раз на нову якусь клітину наражаємось» · «гра в якихось моментах рандомно має іти вперед … для того, щоб у мене було бажання дійти до цього рівня старшого.»
**Means:** nobody is met twice, the space always has things of the player's level, and travellers show what is ahead.
**Replaces:** a part of D-41: things no longer have to grow near the player only.
**The cause of the empty water:** after each reload organelles and cells waited 7–25 minutes outside the screen, and organisms did not exist in the water at all.
**Details:** `discovering/03_MECHANICS.md` → *The big world*

### D-71 · The look of evolution — `CONFIRMED` 2026-12-26 in part
**Owner:** «Мені подобаються щупальця дуже сильно. Віки подобаються, але якщо вони знаходяться не на ніжках, а на самому тілі. Віяла мені не дуже подобаються» · «внутрішнє світіння, намисто і бульбашка запасу – це мені нормально» · «захисний шар я би не робив подвійне … додавав товщину» · «Лусочки взагалі не подобаються. Хмаринка зерен – це прикольно … особливо до кульок.»
**Means:** feelers, cilia only on the body, a necklace, a light inside, bubbles, one shell that gets thicker, a cloud of grains (always for the balls). Fans and scales are out. Long tendrils are a new proposal and wait for the owner.

### D-72 · Everything big is as big as an organism — `CONFIRMED` 2026-12-26
**Owner:** «організм виходить менше, виглядає, ніж 4 клітини. Треба зробити, їх хоча б одного розміру. Тобто загалом розмір максимальних компонентів має бути приблизно як організм. Щоб ним було зручно по екрану пересувати.»
**Means:** chains, groups of organelles and cells are now about 90–100 pixels in radius. The organism stays as it is. Numbers: `06_ENERGY_MATH.md` → *How big the player is*.

### D-73 · Eighteen amino acids — `CONFIRMED` 2026-12-26
**Owner:** «додай більше амінокислот»
**Means:** 14 new real ones, in four families. A family leads to one organelle, so the balance stays the same. `02_STAGES.md` → *Amino acids*. The families are the Game Designer's proposal.

### D-74 · Evolution in the game — `CONFIRMED` 2026-12-26 as a plan, the result waits for the play test
**Owner:** «Намагаюся робити, який написав» (after the question whether to begin evolution with these drawings).
**Means:** the rules of `03_MECHANICS.md` → *Evolution*.
**Added by the Game Designer:** an organism spends almost no energy now, so a bigger store alone would give nothing. *Hold more* also makes the time of collecting longer while the game is closed. To look at again with 2.3, meetings.

### D-75 · Meetings with other organisms — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «якщо гість атакує і він виявився сильнішим, то він забирає частину твоєї енергії в будь-якому випадку, і він ще деякий час … має він на екрані ще плавати і забирати половину енергії, яка генерується там джерелом» · «Якщо організм одного кольору, так, він мирно пливе собі поруч, але ти можеш штовхнути його … Щоб він плив собі за екран і не забирав … ресурси з джерела» · «в середньому 3 за годину супер» · «Гостями не можуть бути рідкісні організми.»
**Means:** the rules of `03_MECHANICS.md` → *Meetings with other organisms*. Closes Q-15.
**Added by the Game Designer:** 2–4 minutes of staying; a second try; a guest of the same colour also takes half of the light, and a push at it always works.

### D-76 · One energy, and mutations come by themselves — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «Нехай тоді все буде навколо енергії.» · «гра має йти сама, без тебе … як тільки набирається достатньо енергії, виникає вірогідність того, що ти будеш мутувати … Особливо велика … якщо енергія в тебе повністю набилася. Ось так давай робити.»
**Means:** no second store and no button. Enough energy gives a chance, a full store the biggest one; a mutation spends energy. Going to a guest and hunting cost a little energy too.
**Replaces:** in D-74 the energy kept apart, the growing price and the longer night of *Hold more*. A first proposal with four paid parts and a button was refused.
**Later the same day:** «зробимо мутацію випадковою до одного з параметрів. І ці параметри будемо підписувати там, де енергія написана … мені не подобається оця величезна картка. Її треба зробити, як вона була раніше.» So the choice of a way is gone. From four drawings the owner chose three small signs in the card in place of the four cells, with an explanation of each under the mouse.
**Details:** `discovering/03_MECHANICS.md` → *Evolution*

### D-77 · The food turns the next mutation — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «кожен елемент має свою перевагу в контексті мутацій … мотивувати набирати конкретний атом чи молекули де багато атому якогось, щоб прокачати конкретний скіл» · «Так, роби варіант А» · «вживання конкретного атому лише збільшує шанс на конкретну мутацію проте не гарантує, оскільки є фактор рандому»
**Means:** H → Speed, O → Recovery (new), C → Store, N → Protection. The food changes only where the next mutation goes, never surely, and not how often.
**Not chosen:** a gain for every so many atoms (it feels like work); a strength for some minutes (it asks for attention).
**Details:** `discovering/03_MECHANICS.md` → *Evolution*

### D-78 · The name of an organism is on its page — `CONFIRMED` 2026-12-26
**Owner:** «мені ось тут не подобається кнопка name та journal. Давай краще її сховаємо, а назвати зможемо на екрані карточки» · «при формуванні організму як варіант будемо пропонувати зробити це на екрані організму - але без переривань гри і не нав'язливо»
**Means:** no button in the card of an organism. At its birth a bubble offers a name once.
**Details:** `discovering/07_UI_UX.md` → *Your creatures*

### D-79 · Recovery makes the next mutation come sooner — `CONFIRMED` 2026-12-26, numbers wait for the play test
**Owner:** «1. так» (to: let Recovery shorten the time to the next mutation, so it is always useful)
**Means:** it no longer gives energy. Before, it worked only 7–29% of the time, because the store is almost always full. A dearer mutation was tried and hardly helped: `docs/audits/release-check-v0.2-2026-12-26.md`.
**Details:** `discovering/06_ENERGY_MATH.md` → *Evolution*

### D-80 · The clear edge of an amino acid stays — `CONFIRMED` 2026-12-26
**Owner:** «щодо амінокислот - добре» (after two drawings, with the advice to keep the clear edge)
**Means:** Q-12 is closed. Behind the secret door glycine can also be chosen in a pair with each of the 18 kinds.

### D-81 · The address of the game is cooh.space — `CONFIRMED` 2026-12-27
**Owner:** «Купив cooh.space на namecheap - давай перенесемо тепер гру туди»
**Means:** GitHub Pages stays the hosting. The progress of the old address does not move: «Поки що гравців там нема. Тільки я. І мені не обов'язково зберігати результат.»

### D-82 · The server is Firebase, on the free plan — `CONFIRMED` 2026-12-27
**Owner:** asked for something without a free plan that falls asleep, then made the project `cooh-97afb` himself.
**Means:** sign-in with Google and Firestore in Europe, plan Spark: no card, so no bill. At the daily limit saving on the server stops until the next day, and the game goes on in the browser.

### D-83 · How the account works — `CONFIRMED` 2026-12-27
Signing in is never forced and never offered by itself. Nothing is lost when two computers meet: a creature that was played on both stays twice. After signing out the browser begins with a new atom. Rules: `discovering/08_TECH.md` → *The account*.

### D-84 · Privacy Policy and deleting the account — `CONFIRMED` 2026-12-27
A page `cooh.space/privacy.html` in simple words, linked from the card of the account. Deleting the account removes the player from the server and keeps the creatures in the browser. Players write to `sayhi.source@gmail.com`.
**Owner about the address:** «нехай пишуть на sayhi.source@gmail.com, не потрібно іншої вказувати»

### D-109 · A fight is a decision: much can be lost — `CONFIRMED` 2026-12-29
**Owner:** «Бійка має забирати дуже багато енергії … щоб мені варто подумати, чи варто лізти в бійку» · «Там має бути щонайменше 10 тисяч витрати» · «якщо я спробував атакувати і програв, то в мене має забрати досить багато енергії»
**Means:** `03_MECHANICS.md` → *Meetings with other organisms*. Replaces the small price of a try of D-76.
**Added by the Planner:** a win gives as much as a loss takes; who only defends itself risks little; a fight begins only when the player points right at the other one, never by accident; below 10,000 energy it is not possible.

### D-108 · The energy comes and goes — `CONFIRMED` 2026-12-29
**Owner:** «енергію заповнити повністю було можливо, але вона постійно кудись витрачається і постійно приходить» · «Я б робив варіант Г помірно» (of four tested ways: a price for every try, energy for life itself, and mutations a little more often)
**Means:** `03_MECHANICS.md` → *Evolution*, `06_ENERGY_MATH.md` → *The organism eats*. Food of an organism is no longer free (D-50, D-76).

### D-107 · Other organisms live as the player's does — `CONFIRMED` 2026-12-28
**Owner:** «інші організми можуть з'їдати все ж те саме, що і мій організм. І поведінка у них має бути така ж сама» · «дуже рідко, але я думаю, буде з'являтися два організми, які між собою зцепилися і будуть іще й битися. Один із них відлетить, інший залишиться, і потім я полечу битися»
**Means:** `03_MECHANICS.md` → *Meetings with other organisms*, *Nobody swims through others*.

### D-106 · Everything bounces off everything — `CONFIRMED` 2026-12-28
**Owner:** «Всі компоненти мають між собою ударятися, відбиватися, відлітати» · «нічого не напливає на іншого»
**Means:** `03_MECHANICS.md` → *Nobody swims through others*. A protein takes only amino acids, as before.

### D-105 · A cell is never sure food — `CONFIRMED` 2026-12-28
**Owner:** the organism must not eat every cell of its colour, only with a chance, and «чим більше клітин, тим менше ймовірніше, що я їх з'їм»
**Means:** the numbers in `06_ENERGY_MATH.md` → *The organism eats*. Groups of two to four cells are food now.

### D-104 · A colour is the colour of the loved atom; green is rare — `CONFIRMED` 2026-12-28
**Owner:** orange must go with carbon, violet with nitrogen, white with hydrogen; green is a unique, very rare colour that eats everything and any cells, but with a smaller chance and less energy. «Так, роби за планом»
**Means:** `02_STAGES.md` → *Organelles*, `03_MECHANICS.md` → *The food of an organism*. Replaces the colours of D-47 and D-89.
**Added by the Planner:** the fat droplet as the orange organelle: fat is made mostly of carbon.

### D-103 · Other creatures pull the next mutation — `CONFIRMED` 2026-12-28
**Owner:** «якщо я з'їм, наприклад, клітину іншого кольору, то в мене енергії забереться, але мутація збільшиться до цього кольору більше, ніж якби я їв відповідний колір … якщо я перемагаю організм іншого кольору, то так само мені додається до очків мутації відповідного кольору» · «Так, роби»
**Means:** `03_MECHANICS.md` → *Evolution*. Points: a cell of the own colour 5, of another colour 15, a won meeting 25; an atom is 1. The owner saw the numbers before the work.
**Changes:** D-77, "other cells do not count".

### D-102 · The next mutation is seen under the mouse — `CONFIRMED` 2026-12-28
**Owner:** «при наведенні на speed, або recovery, або store, або protection у нас оце з'являється next mutation з градацією … Мені не подобається, що ця картка стала занадто великою» · «Роби варіант A»
**Means:** the card has only the four signs. Each sign opens what it gives, the chance of the next mutation and four lines for which one. `03_MECHANICS.md` → *Evolution*.
**Changes:** D-101, the coloured line on the card.
**Dropped:** a thin line under the signs; signs as wide as their chances.

### D-101 · Organisms throw out unloved atoms too; the next mutation is shown in one place — `CONFIRMED` 2026-12-28
**Owner:** «Коли я організмом намагаюсь поглинути молекули, у мене всі вони поглинаються. У мене вуглець не розсипається.» · «щоб було чітко зрозуміло, що таке вірогідність наступного мутації і вірогідність самої мутації … це конфюзить зараз досить»
**Means:** `03_MECHANICS.md` → *Loved and unloved atoms*, *Evolution*. From a molecule the unloved atoms fly away at every stage; a single one an organism may still eat, for its mutation. The card shows separately what the mutations gave, how likely the next one is, and which one. The owner approved the way of showing it.
**Changes:** D-99, "an organism eats everything". The chances themselves are the same.

### D-100 · The food turns the next mutation slowly — `CONFIRMED` 2026-12-28
**Owner:** «Головне зробити так, що треба нормально так кисень наїстися, щоб він піднявся до 70 … але не так, що я з'їв 4 кисня і в мене вже 20, не знаю, там або 30%»
**Means:** each way begins with 40 points (before 3), and the organism remembers about 600 (before 60). `06_ENERGY_MATH.md` → *Evolution*. The numbers are the Game Designer's; the owner approved them.

### D-99 · Loved and unloved atoms — `CONFIRMED` 2026-12-28
**Owner:** «він поглинає тільки улюблені і звичайні атоми, а не найменш улюблені, які ми оберемо, він виштовхує» · «нелюбимий атом буде давати найменше енергії … Якщо ти зібрав 10 підряд атомів нелюбимих атомів, то в тебе зменшується енергія, типу як отравився» · «органела або клітина, не обов'язково їм їсти той нітроген … А от організм може вже його їсти для того, щоб отримати мутацію»
**Means:** `03_MECHANICS.md` → *Loved and unloved atoms*. The pairs of colours and atoms were shown to the owner. "In a row" means: with nothing loved between them. The numbers are the Game Designer's; the owner approved them.
**Dropped:** unloved atoms that give nothing.

### D-98 · An organism can try its strength with any organism of another colour — `CONFIRMED` 2026-12-27
**Owner:** «я усі орнанізми виштовхував, ніразу не боровся» · «Так, зроби» (to: a traveller does not attack, but a touch begins a meeting by the same rules, with a smaller reward)
**Why:** of 13 organisms in an hour only 2 were guests of another colour, 10 were travellers.
**Means:** `03_MECHANICS.md` → *Meetings with other organisms*. "About 3 guests in an hour" (D-75) stays for those that come by themselves. **Changed after a check:** the reward is the same as from a guest. With a smaller one a player who goes to every traveller loses energy even with a full store.

### D-97 · The energy code works for five minutes — `CONFIRMED` 2026-12-27
**Owner:** «тепер чит про поповнення енергії має бути змінений - тепер при введенні того читу в мене на 5 хв максимальний об'єм енергії на постійній основі»
**Means:** the store stays full for 5 minutes, before: it was filled once (D-88). `03_MECHANICS.md` → *The secret door*.

### D-96 · Nobody swims through others — `CONFIRMED` 2026-12-27
**Owner:** «інші організми зливаються з молекулами, а поведінка має бути така сама як у нас, тобто поглинатись або відштовхуватись. Так само ми не можемо зливатися з іншими клітинами навіть нашого кольору, хіба вона нас поглинула або ми її, інакше - відбиватися»
**Means:** `03_MECHANICS.md` → *Nobody swims through others*. Smaller travellers no longer let the player pass (before: a soft touch).

### D-95 · The build may be 400 KB, and a third secret code — `CONFIRMED` 2026-12-27
**Owner:** «Так, підніми ліміт до 400 КБ. І додай новий чит, який збільшує на 5 хв вірогідність для поглинання мною інших відповідних сутностей в 3 рази і нехай буде таймер»
**Means:** `08_TECH.md` → *Performance*; `03_MECHANICS.md` → *The secret door*. The rule "no countdowns" stays for players: only who knows the code sees this one.

### D-94 · An organism can take in a cell for a moment — `CONFIRMED` 2026-12-27
**Owner:** «1. так звісно» (to: may an organism rarely take in your cell for a few seconds?) · «2. так» (to: "costs" before every price)
**Means:** `03_MECHANICS.md` → *Other cells*. The chance of 15% is the Game Designer's; the owner approved it.

### D-93 · No fixed numbers — `CONFIRMED` 2026-12-27
**Owner:** «поглинання усіх молекул дає 1800 енергії, зникає елемент рандому. Немає бути взагалі ніяких стабільних цифр, хіба що їх застосували щоб уникнути надмірного навантаження» · «плюс за логікою де менше атотмів у молекулі там менше має бути енергії»
**Means:** `03_MECHANICS.md` → *Nothing is the same twice*. The ranges are the Game Designer's; the owner approved them.

### D-92 · Food circles around an organelle first — `CONFIRMED` 2026-12-27
**Owner:** «повелінка молекули має бути така ж як у атомів, як тільки ми підлетіли до неї, вона кружляє навколо, поки не спрацює вірогідність - далі або відлітає або поглинається / розсипається»
**Means:** `03_MECHANICS.md` → *What an organelle eats*. The Game Designer made it the same for amino acids, proteins and loved atoms.

### D-91 · Older and stronger things push the player — `CONFIRMED` 2026-12-27
**Owner:** «якщо до нас запливає сутність сильніша або старша то не ми її виштовхуємо а вона нас відштовхує, тобто ми не зможемо піти прямим курсом до атома наприклад, треба буде облітати інакше відскочимо в сторону від удару»
**Means:** `03_MECHANICS.md` → *Older and stronger things*. Another cell can still hold the player inside.
**Added by the Game Designer, approved by the owner:** the table of who is older, and the strength of the push.

### D-90 · A loved atom is mostly eaten, not always — `CONFIRMED` 2026-12-27
**Owner:** «Улюблений атом має у більності випадків зїдатися але не завжди, лишаємо фактор рандому»
**Means:** the chance is 80%. The number is the Game Designer's; the owner approved it.

### D-89 · An organelle and a cell love their atom — `CONFIRMED` 2026-12-27
**Owner:** «якщо в мене вона синя, то, мабуть, кисень має вона поглинати… Клітина так само має поглинати. Те, що їй найбільше підходить.» · «Так, роби» · «плюс має бути ймовірність поглинути молекули чи амінокислоти, білки, забравши тільки необхідне умовно кажучи а все інше розсипати. Окрім білків, має бути маленька ймовірність поглинути білки»
**Means:** `03_MECHANICS.md` → *What an organelle eats*.
**Added by the Game Designer:** it gives energy, not material; the chain comes first; an organelle has the colour of its kind (before, the colour came from its look by chance).

### D-88 · A second secret code: full energy — `CONFIRMED` 2026-12-27
**Owner:** «мені потрібен новий, щоб я міг додати собі, заповнити енергію на максимум» · «так само, щоб він був захищений, можливо, навіть в env файлі на репозиторії»
**Means:** the game has only the print of the code, as with the first one (D-59). There is no env file with the codes: the project is public, so everybody could read it.

### D-87 · Feedback and Support are on the screen of the game — `CONFIRMED` 2026-12-27
**Owner:** «Додай фідбек і донат десь на видному місці» · «Варіант А» (of three pictures: two buttons with words at the bottom right)
**Means:** `07_UI_UX.md`. They are no longer in the settings.

### D-86 · The donate button — `CONFIRMED` 2026-12-27
**Owner:** «Додай ще кнопку донату» (with the address of a wallet: USDT, TRC-20)
**Means:** *Support* in the settings opens a small card with the address, a QR code and a warning about the network. It gives nothing in the game and never opens by itself.

### D-85 · First people, then the online part — `CONFIRMED` 2026-12-27
**Owner:** «онлайн ми поки не розглядаємо, поки я не побачу, що ця гра заходить людям» · «Це гра для фану а не для повноцінного розвитку, хіба вона вистрелить.»
**Means:** no meetings of real players now. The game gets one field for feedback and a small counter of visits; the owner shows the game to people. Everything stays free and simple.
**Added by the Planner:** the counter is GoatCounter in place of Google Analytics: no cookies, so no banner. The player is asked for feedback one time, after 10 minutes of play, by a bubble that goes away by itself.

## Dropped

### X-04 · The map with sectors — dropped 2026-12-26 (D-67)
It makes a calm game complicated.

### X-01 · Viruses and immunity — dropped 2026-12-25 (start brief)
**Owner:** «Віруси й імунітет прибрано.»

### X-03 · Cell fights with NPCs in v0.1 — dropped 2026-12-25
The owner moved fights to a later version, between organisms (D-20).

### X-02 · The name "Primordial"
The old name of the game. Now it is COOH. The old name still appears in the early mock-ups and in the prototype's storage key.
