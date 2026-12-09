import type { FaqItem } from "@/lib/seo";

export type SeoLocale = "ru" | "en";

export type SeoSection = {
  title: string;
  text: string;
  list?: string[];
};

export type SeoLink = {
  label: string;
  path: string;
};

export type SeoPageContent = {
  eyebrow: string;
  title: string;
  lead: string;
  intro: string[];
  sections: SeoSection[];
  links?: SeoLink[];
  faqTitle: string;
  faq: FaqItem[];
};

export type HomeSeoContent = {
  introTitle: string;
  intro: string[];
  faqTitle: string;
  faq: FaqItem[];
};

export type SeoContent = {
  home: HomeSeoContent;
  hub: SeoPageContent;
  guide: SeoPageContent;
  notation: SeoPageContent;
  online: SeoPageContent;
  size: SeoPageContent;
  beginner: SeoPageContent;
};

const ru: SeoContent = {
  home: {
    introTitle: "Японские кроссворды онлайн",
    intro: [
      "Числа слева и сверху показывают, сколько клеток закрашено подряд. Из этих подсказок постепенно проступает картина — без слов, перебора и угадывания.",
      "Здесь нет таймеров и обязательной регистрации: откройте головоломку 8×8–12×12 на десять минут или большую картину, разбитую на сектора 5×5 и 10×10. Прогресс сохраняется в браузере автоматически.",
    ],
    faqTitle: "Частые вопросы",
    faq: [
      {
        question: "Чем японский кроссворд отличается от сканворда?",
        answer:
          "В сканворде клетки заполняют словами. В японском кроссворде слов нет: числа обозначают длины групп закрашенных клеток, а решение — это картинка.",
      },
      {
        question: "Нужна ли регистрация, чтобы играть?",
        answer:
          "Нет. Все головоломки доступны сразу и бесплатно. Аккаунт нужен только для синхронизации прогресса между устройствами.",
      },
      {
        question: "Сколько времени занимает одна головоломка?",
        answer:
          "Маленькая 8×8–12×12 решается за 5–15 минут. Большую картину можно собирать по секторам несколько вечеров: прогресс сохраняется автоматически.",
      },
      {
        question: "Можно ли играть с телефона?",
        answer:
          "Да. На телефоне удобнее решать по секторам; полная доска с зумом доступна на компьютере и планшете от 1024 px.",
      },
    ],
  },
  hub: {
    eyebrow: "Справочник",
    title: "Японские кроссворды",
    lead: "Правила, форматы и коллекция: как читать числа, чем отличаются чёрно-белые кроссворды от цветных и с чего начать.",
    intro: [
      "Японский кроссворд, или нонограмма, — головоломка без слов. Числа по краям сетки задают длины групп закрашенных клеток; когда все числа сходятся, клетки складываются в картину.",
    ],
    sections: [
      {
        title: "Как читать числа",
        text: "Число показывает, сколько закрашенных клеток идёт подряд. Несколько чисел в строке — несколько групп, между ними минимум одна пустая клетка. Порядок чисел совпадает с порядком групп: слева направо и сверху вниз.",
      },
      {
        title: "Чёрно-белые и цветные",
        text: "В чёрно-белом кроссворде клетка либо закрашена, либо пуста. В цветном числа дополнительно задают цвет. В коллекции «Нонограм» только чёрно-белые картины: тушь, клетка и рисовая бумага.",
      },
      {
        title: "Чем муралы отличаются от классики",
        text: "Большие картины разбиты на сектора 5×5 и 10×10 с собственными подсказками. Сектор можно решать отдельно, а прогресс складывается в целую картину. На компьютере доступен режим «Целиком» — вся картина на одной доске с зумом.",
      },
      {
        title: "С чего начать",
        text: "Начните с коротких головоломок 8×8–10×10: «Фонарь», «Сакура», «Тории». Когда числа начнут складываться в картину, переходите к «Журавлю», «Волне» и «Карпу», а затем к большим муралам.",
      },
    ],
    links: [
      { label: "Как решать: пошаговый гайд", path: "/yaponskie-krossvordy/kak-reshat/" },
      { label: "Обозначения и подсказки", path: "/yaponskie-krossvordy/oboznacheniya/" },
    ],
    faqTitle: "Вопросы о японских кроссвордах",
    faq: [
      {
        question: "Что такое нонограмма?",
        answer:
          "То же, что японский кроссворд: сетка с числами, из которой в итоге получается картинка.",
      },
      {
        question: "Нужны ли знания языка или математика?",
        answer:
          "Нет. Нужна только логика: числа подсказывают, где стоят группы закрашенных клеток.",
      },
      {
        question: "Можно ли ошибиться?",
        answer:
          "В обучающих головоломках есть проверка ошибок. В муралах победа засчитывается по подсказкам, а конкретные ошибки не подсвечиваются.",
      },
      {
        question: "Сохраняется ли прогресс?",
        answer:
          "Да, автоматически в браузере. С аккаунтом прогресс дополнительно хранится на сервере и синхронизируется между устройствами.",
      },
    ],
  },
  guide: {
    eyebrow: "Гайд",
    title: "Как решать японские кроссворды",
    lead: "Пошаговый метод: от чисел на краях до готовой картины. Без угадывания и перебора.",
    intro: [
      "Японский кроссворд решается логически. Каждая строка и столбец подсказывают, где могут стоять закрашенные клетки, а каждый поставленный крестик сужает варианты для соседних линий.",
    ],
    sections: [
      {
        title: "1. Найдите полные линии",
        text: "Сложите числа линии и прибавьте по одной пустой клетке между группами. Если сумма равна длине линии, она определена целиком: группы стоят вплотную к краям, а между ними ровно по одному промежутку. Такие линии заполняются сразу.",
      },
      {
        title: "2. Используйте перекрытие",
        text: "Если число больше половины длины линии, часть клеток закрашена точно. Для линии длиной 10 и числа 7 это клетки с 4-й по 7-ю: группа из семи клеток не может не задеть этот отрезок, как её ни сдвигай.",
      },
      {
        title: "3. Отмечайте пустые клетки",
        text: "Пустые клетки так же важны, как закрашенные. Поставив группу, отметьте клетки до и после неё: между группами всегда есть хотя бы один промежуток. Крестики уменьшают число вариантов и часто сразу открывают следующую линию.",
      },
      {
        title: "4. Работайте от краёв",
        text: "Числа у края линии ограничивают положение группы. Если первое число совпадает с краем и после него остаётся мало места, группа почти закреплена. Начинайте с линий, где вариантов меньше всего.",
      },
      {
        title: "5. Не угадывайте",
        text: "У японского кроссворда единственное решение, и оно выводится логически. Если приходится выбирать наугад, значит пропущена подсказка. Ошибка почти всегда приводит к противоречию через несколько ходов — тогда вернитесь к последнему уверенному шагу.",
      },
      {
        title: "6. Большие картины",
        text: "Муралы разбиты на сектора 5×5 и 10×10: у каждого свои числа, и его можно решать как отдельный кроссворд. Прогресс суммируется в целую картину. На компьютере доступен режим «Целиком» — вся картина на одной доске с зумом и клавиатурой.",
      },
      {
        title: "7. Тренировка",
        text: "Начните с «Фонаря» 8×8, затем «Сакуры» и «Торий» 10×10. Когда числа начнут складываться в картину, переходите к «Журавлю», «Волне» и «Карпу».",
      },
    ],
    links: [
      { label: "Справочник: правила и форматы", path: "/yaponskie-krossvordy/" },
      { label: "Кроссворды 10×10", path: "/yaponskie-krossvordy/10x10/" },
    ],
    faqTitle: "Вопросы о решении",
    faq: [
      {
        question: "Нужно ли угадывать?",
        answer:
          "Нет. Решение единственное и выводится логически. Если без догадок не получается, значит какая-то линия разобрана не до конца.",
      },
      {
        question: "Что делать, если застрял?",
        answer:
          "Пересчитайте линии, где осталось мало свободных клеток, и отметьте заведомо пустые. В обучающих головоломках можно включить проверку ошибок.",
      },
      {
        question: "Можно ли решать на телефоне?",
        answer:
          "Да. На телефоне удобнее по секторам; полная доска с зумом доступна на компьютере и планшете от 1024 px.",
      },
      {
        question: "Зачем нужны крестики?",
        answer:
          "Они фиксируют пустые клетки. Так видно, куда группа уже не поместится, и вариантов становится меньше.",
      },
    ],
  },
  notation: {
    eyebrow: "Справочник",
    title: "Обозначения и подсказки",
    lead: "Что означают числа, крестики и зачёркнутые подсказки — и как работает запас подсказок.",
    intro: [
      "В японском кроссворде нет слов: вся информация записана числами по краям сетки и состоянием клеток. Если понимать эти обозначения, решение идёт без догадок.",
    ],
    sections: [
      {
        title: "Числа — это длины групп",
        text: "Одно число — одна группа закрашенных клеток подряд. Несколько чисел — несколько групп, между ними минимум одна пустая клетка. Порядок чисел совпадает с порядком групп: слева направо в строке и сверху вниз в столбце. Ноль в подсказках не используется.",
      },
      {
        title: "Три состояния клетки",
        text: "Клетка может быть закрашенной, заведомо пустой или ещё неизвестной. Крестик отмечает пустую: туда группа не помещается. Пустая клетка без крестика — это не «пусто», а «пока не решено», её ещё можно закрасить.",
      },
      {
        title: "Запас подсказок",
        text: "На каждую картину даётся три подсказки. Одна возвращается каждые 30 минут, пока запас не станет полным. Подсказка открывает одну верную клетку. В муралах запас общий для режимов 5×5, 10×10 и «Целиком» — тратить его в одном секторе и получать в другом нельзя.",
      },
      {
        title: "Зачёркнутые подсказки",
        text: "Истраченные подсказки отмечаются зачёркиванием, рядом виден таймер до следующей. Когда запас полный, таймер скрыт. Подсказки бесплатные, регистрация для них не нужна.",
      },
      {
        title: "Проверка ошибок",
        text: "В обучающих головоломках есть проверка: панель сообщает, что в решении есть ошибка, и по кнопке «Показать ошибки» подсвечивает неверные клетки. В муралах конкретные ошибки не подсвечиваются: победа считается по подсказкам строк и столбцов, поэтому ориентируйтесь на числа.",
      },
      {
        title: "Сектора и режимы",
        text: "Большие картины разбиты на сектора 5×5 и 10×10. У каждого сектора свои числа, но прогресс и запас подсказок общие. На компьютере доступен режим «Целиком» — вся картина на одной доске, с зумом и управлением с клавиатуры.",
      },
    ],
    links: [
      { label: "Как решать: пошаговый гайд", path: "/yaponskie-krossvordy/kak-reshat/" },
      { label: "Справочник: правила и форматы", path: "/yaponskie-krossvordy/" },
      { label: "Кроссворды 10×10", path: "/yaponskie-krossvordy/10x10/" },
    ],
    faqTitle: "Вопросы об обозначениях",
    faq: [
      {
        question: "Что означает ноль в подсказках?",
        answer:
          "Ничего: ноль не используется. Если чисел нет, линия полностью пустая.",
      },
      {
        question: "Почему подсказка не срабатывает?",
        answer:
          "Либо запас равен нулю и нужно дождаться восстановления, либо открывать уже нечего — все клетки стоят верно.",
      },
      {
        question: "Сбрасывается ли запас при смене режима?",
        answer:
          "Нет. В муралах 5×5, 10×10 и «Целиком» это один общий запас на картину.",
      },
      {
        question: "Подсказки платные?",
        answer: "Нет, они бесплатны и не требуют аккаунта.",
      },
    ],
  },
  online: {
    eyebrow: "Играть",
    title: "Японские кроссворды онлайн",
    lead: "Бесплатно, без регистрации и установки: откройте головоломку в браузере и заполняйте клетки по числам.",
    intro: [
      "Все кроссворды работают прямо на странице: ничего не нужно скачивать. Начните с короткой головоломки 8×8 или выберите большую картину и собирайте её по секторам.",
    ],
    sections: [
      {
        title: "Бесплатно и без регистрации",
        text: "Играть можно сразу: ни email, ни пароля, ни подтверждений. Аккаунт нужен только тем, кто хочет переносить прогресс между устройствами.",
      },
      {
        title: "На компьютере и телефоне",
        text: "На телефоне открывайте головоломку по секторам — карта прокручивается, клетки крупные. На компьютере и планшете от 1024 px доступна полная доска с зумом и управлением с клавиатуры.",
      },
      {
        title: "Прогресс не теряется",
        text: "Заполненные клетки, подсказки и время сохраняются в браузере автоматически. Если очистить данные сайта, прогресс пропадёт — поэтому важные результаты можно выгрузить в файл.",
      },
    ],
    faqTitle: "Вопросы об игре онлайн",
    faq: [
      {
        question: "Нужно ли что-то устанавливать?",
        answer:
          "Нет. Это обычный сайт: игра открывается в браузере на компьютере, планшете и телефоне.",
      },
      {
        question: "Есть ли реклама?",
        answer:
          "Нет рекламных блоков и всплывающих окон. Проект поддерживают добровольные донаты.",
      },
      {
        question: "Можно ли играть без интернета?",
        answer:
          "После загрузки страницы игра работает офлайн, прогресс хранится в браузере. Для синхронизации с аккаунтом нужен интернет.",
      },
    ],
  },
  size: {
    eyebrow: "Размер",
    title: "Японские кроссворды 10×10",
    lead: "Четыре головоломки 10×10: «Сакура», «Тории», «Журавль» и «Волна» — по 5–15 минут каждая.",
    intro: [
      "Сетка 10×10 — удобный размер, чтобы освоить правила: чисел немного, картинка читается, а ошибку легко заметить и исправить.",
    ],
    sections: [
      {
        title: "Почему 10×10",
        text: "Это 100 клеток: достаточно, чтобы получился узнаваемый рисунок, и достаточно мало, чтобы решить головоломку за один вечер. Такой размер хорошо подходит для первого знакомства с японскими кроссвордами.",
      },
      {
        title: "Как решать",
        text: "Начните с строк и столбцов, где сумма чисел равна размеру сетки или близка к нему. Затем отмечайте пустые клетки: они сужают варианты для соседних линий.",
      },
    ],
    faqTitle: "Вопросы о кроссвордах 10×10",
    faq: [
      {
        question: "Сколько клеток в сетке 10×10?",
        answer: "Сто: десять строк и десять столбцов.",
      },
      {
        question: "Это сложный размер?",
        answer:
          "Нет. 10×10 — средний уровень: проще, чем 12×12, но интереснее, чем 8×8.",
      },
    ],
  },
  beginner: {
    eyebrow: "Новичкам",
    title: "Японские кроссворды для начинающих",
    lead: "С чего начать, как читать числа и какие ошибки встречаются чаще всего.",
    intro: [
      "Японский кроссворд не требует словарного запаса и не проверяет эрудицию. Достаточно понимать, что означают числа, и действовать последовательно.",
    ],
    sections: [
      {
        title: "Первые шаги",
        text: "Возьмите головоломку 8×8 или 10×10. Найдите строку, где сумма чисел с пробелами равна ширине сетки: такие линии заполняются целиком. Затем ищите линии, где группа почти совпадает с размером.",
        list: [
          "«Фонарь» 8×8 — самый короткий кроссворд коллекции;",
          "«Сакура» и «Тории» 10×10 — простые картинки с понятными подсказками;",
          "«Журавль» и «Волна» 10×10 — следующий шаг;",
          "«Карп» 12×12 — когда правила уже запомнились.",
        ],
      },
      {
        title: "Три правила",
        text: "Этого достаточно, чтобы не гадать.",
        list: [
          "Числа — это длины групп закрашенных клеток, а не количество закрашенных клеток в строке.",
          "Между группами всегда есть минимум одна пустая клетка.",
          "Порядок чисел совпадает с порядком групп: слева направо и сверху вниз.",
        ],
      },
      {
        title: "Частые ошибки",
        text: "Новички чаще всего считают числа суммой закрашенных клеток, забывают про обязательный промежуток между группами и пытаются угадывать. Угадывание почти всегда приводит к противоречию: лучше вернуться к строке, где вариант остался один.",
      },
    ],
    faqTitle: "Вопросы новичков",
    faq: [
      {
        question: "С какого размера начать?",
        answer:
          "С 8×8 или 10×10. На сетке 10×10 картинка уже узнаваемая, но решение не растягивается на часы.",
      },
      {
        question: "Что делать, если застрял?",
        answer:
          "Пересчитайте строки, где осталось мало свободных клеток, и отметьте заведомо пустые. В обучающих головоломках можно включить проверку ошибок.",
      },
      {
        question: "Нужно ли угадывать?",
        answer:
          "Нет. У японского кроссворда единственное решение, и оно выводится логически. Угадывание — признак того, что пропущена подсказка.",
      },
    ],
  },
};

const en: SeoContent = {
  home: {
    introTitle: "Japanese crosswords online",
    intro: [
      "Numbers along the edges tell you how many cells are filled in a row. Piece by piece the clues turn into a picture — no words, no guessing.",
      "There are no timers and no sign-up: solve a small 8×8–12×12 puzzle in ten minutes or a large mural split into 5×5 and 10×10 sectors. Progress is saved in your browser automatically.",
    ],
    faqTitle: "Common questions",
    faq: [
      {
        question: "How is a Japanese crossword different from a word puzzle?",
        answer:
          "Word puzzles are filled with words. Japanese crosswords have no words: numbers give the lengths of filled groups, and the solution is a picture.",
      },
      {
        question: "Do I need an account to play?",
        answer:
          "No. Every puzzle is free and available right away. An account only adds sync between devices.",
      },
      {
        question: "How long does one puzzle take?",
        answer:
          "A small 8×8–12×12 puzzle takes 5–15 minutes. A large mural can be assembled sector by sector over several evenings.",
      },
      {
        question: "Can I play on a phone?",
        answer:
          "Yes. Sector play works on phones; the full board with zoom is available on computers and tablets from 1024 px.",
      },
    ],
  },
  hub: {
    eyebrow: "Guide",
    title: "Japanese crosswords",
    lead: "Rules, formats and the collection: how to read the numbers, how black-and-white puzzles differ from colour ones, and where to start.",
    intro: [
      "A Japanese crossword, or nonogram, is a puzzle without words. Numbers along the edges give the lengths of filled groups; when every number fits, the cells form a picture.",
    ],
    sections: [
      {
        title: "Reading the numbers",
        text: "A number is the length of one filled group. Several numbers mean several groups with at least one empty cell between them. The order matches the groups: left to right and top to bottom.",
      },
      {
        title: "Black-and-white and colour",
        text: "In a black-and-white puzzle a cell is either filled or empty. In a colour puzzle the numbers also set the colour. The Nonogram collection is black-and-white only: ink, cells and rice paper.",
      },
      {
        title: "How murals differ",
        text: "Large pictures are split into 5×5 and 10×10 sectors with their own clues. You can solve a sector on its own while progress adds up to the whole picture. On a computer the full board opens with zoom.",
      },
      {
        title: "Where to start",
        text: "Start with the short 8×8–10×10 puzzles: Lantern, Sakura, Torii. Then move on to Crane, Wave and Koi, and finally to the large murals.",
      },
    ],
    links: [
      { label: "How to solve: step-by-step guide", path: "/yaponskie-krossvordy/kak-reshat/" },
      { label: "Notation and hints", path: "/yaponskie-krossvordy/oboznacheniya/" },
    ],
    faqTitle: "Questions about Japanese crosswords",
    faq: [
      {
        question: "What is a nonogram?",
        answer:
          "Another name for a Japanese crossword: a grid with numbers that resolves into a picture.",
      },
      {
        question: "Do I need language skills or maths?",
        answer:
          "No. Only logic: the numbers show where groups of filled cells belong.",
      },
      {
        question: "Can I make a mistake?",
        answer:
          "Tutorial puzzles can check for errors. Murals are won by hints, without highlighting specific mistakes.",
      },
      {
        question: "Is progress saved?",
        answer:
          "Yes, in your browser. With an account it is also stored on the server and synced between devices.",
      },
    ],
  },
  guide: {
    eyebrow: "Guide",
    title: "How to solve Japanese crosswords",
    lead: "A step-by-step method: from the numbers on the edges to the finished picture. No guessing.",
    intro: [
      "A Japanese crossword is solved by logic. Every row and column tells you where filled cells can be, and every cross you place narrows the options for neighbouring lines.",
    ],
    sections: [
      {
        title: "1. Find complete lines",
        text: "Add the numbers in a line and one empty cell between groups. If the total equals the line length, the line is fully determined: groups touch the edges and exactly one gap sits between them. Fill such lines immediately.",
      },
      {
        title: "2. Use overlap",
        text: "If a number is longer than half the line, some cells are certainly filled. For a line of 10 and the number 7 those are cells 4 to 7: a group of seven cannot avoid that span, however you shift it.",
      },
      {
        title: "3. Mark empty cells",
        text: "Empty cells matter as much as filled ones. After placing a group, mark the cells before and after it: groups always have at least one gap between them. Crosses reduce options and often open the next line.",
      },
      {
        title: "4. Work from the edges",
        text: "Numbers near an edge limit where a group can sit. If the first number touches the edge and little space remains after it, the group is almost fixed. Start with the lines that have the fewest options.",
      },
      {
        title: "5. Do not guess",
        text: "A Japanese crossword has a single solution that follows from logic. If you have to guess, a clue was missed. A mistake almost always leads to a contradiction a few moves later — go back to the last confident step.",
      },
      {
        title: "6. Large pictures",
        text: "Murals are split into 5×5 and 10×10 sectors, each with its own numbers, so a sector works as a separate puzzle. Progress adds up to the whole picture. On a computer the full board opens with zoom and keyboard controls.",
      },
      {
        title: "7. Practice",
        text: "Start with Lantern 8×8, then Sakura and Torii 10×10. When the numbers begin to form a picture, move on to Crane, Wave and Koi.",
      },
    ],
    links: [
      { label: "Guide: rules and formats", path: "/yaponskie-krossvordy/" },
      { label: "10×10 crosswords", path: "/yaponskie-krossvordy/10x10/" },
    ],
    faqTitle: "Questions about solving",
    faq: [
      {
        question: "Do I have to guess?",
        answer:
          "No. The solution is unique and follows from logic. If guessing feels necessary, some line has not been worked through.",
      },
      {
        question: "What if I get stuck?",
        answer:
          "Recount lines with only a few empty cells and mark obviously empty ones. Tutorial puzzles can check for errors.",
      },
      {
        question: "Can I solve on a phone?",
        answer:
          "Yes. Sector play works on phones; the full board with zoom is available on computers and tablets from 1024 px.",
      },
      {
        question: "Why use crosses?",
        answer:
          "They record empty cells, so you can see where a group no longer fits and the number of options drops.",
      },
    ],
  },
  notation: {
    eyebrow: "Reference",
    title: "Notation and hints",
    lead: "What the numbers, crosses and crossed-out hints mean — and how the hint supply works.",
    intro: [
      "A Japanese crossword has no words: all information is written in the numbers along the grid and in the state of the cells. Once the notation is clear, solving needs no guessing.",
    ],
    sections: [
      {
        title: "Numbers are group lengths",
        text: "One number is one run of filled cells. Several numbers mean several groups with at least one empty cell between them. The order matches the groups: left to right in a row and top to bottom in a column. Zero is never used.",
      },
      {
        title: "Three cell states",
        text: "A cell can be filled, known to be empty, or still unknown. A cross marks an empty cell: no group fits there. An empty cell without a cross is not “empty” but “not solved yet” — it can still be filled.",
      },
      {
        title: "The hint supply",
        text: "Each picture gives three hints. One returns every 30 minutes until the supply is full. A hint reveals one correct cell. In murals the supply is shared across 5×5, 10×10 and the full-board mode — you cannot spend it in one sector and get more in another.",
      },
      {
        title: "Crossed-out hints",
        text: "Spent hints are crossed out, with a timer to the next one. When the supply is full the timer is hidden. Hints are free and need no account.",
      },
      {
        title: "Error checking",
        text: "Tutorial puzzles check the solution: a panel reports an error, and the “Show mistakes” button highlights wrong cells. Murals do not highlight specific mistakes: victory is counted by row and column clues, so rely on the numbers.",
      },
      {
        title: "Sectors and modes",
        text: "Large pictures are split into 5×5 and 10×10 sectors. Each sector has its own numbers, while progress and hints are shared. On a computer the full-board mode shows the whole picture with zoom and keyboard controls.",
      },
    ],
    links: [
      { label: "How to solve: step-by-step guide", path: "/yaponskie-krossvordy/kak-reshat/" },
      { label: "Guide: rules and formats", path: "/yaponskie-krossvordy/" },
      { label: "10×10 crosswords", path: "/yaponskie-krossvordy/10x10/" },
    ],
    faqTitle: "Questions about notation",
    faq: [
      {
        question: "What does zero mean in the clues?",
        answer: "Nothing: zero is not used. A line without numbers is completely empty.",
      },
      {
        question: "Why does a hint not work?",
        answer:
          "Either the supply is empty and you need to wait, or there is nothing left to reveal — every cell is already correct.",
      },
      {
        question: "Does the supply reset when I switch modes?",
        answer:
          "No. In murals 5×5, 10×10 and full board share one supply per picture.",
      },
      {
        question: "Are hints paid?",
        answer: "No, they are free and require no account.",
      },
    ],
  },
  online: {
    eyebrow: "Play",
    title: "Japanese crosswords online",
    lead: "Free, no sign-up and nothing to install: open a puzzle in your browser and fill the cells by the numbers.",
    intro: [
      "Every crossword runs right on the page. Start with a short 8×8 puzzle or pick a large mural and assemble it sector by sector.",
    ],
    sections: [
      {
        title: "Free and without registration",
        text: "Play immediately: no email, no password, no confirmation. An account is only for those who want progress on several devices.",
      },
      {
        title: "Desktop and mobile",
        text: "On a phone, solve sector by sector — the map scrolls and cells stay large. On a computer or tablet from 1024 px the full board opens with zoom and keyboard controls.",
      },
      {
        title: "Progress is not lost",
        text: "Filled cells, hints and time are saved in the browser automatically. You can also export your results to a file.",
      },
    ],
    faqTitle: "Questions about playing online",
    faq: [
      {
        question: "Do I need to install anything?",
        answer:
          "No. It is a regular website that opens in a browser on a computer, tablet or phone.",
      },
      {
        question: "Are there ads?",
        answer:
          "No ad blocks or pop-ups. The project is supported by voluntary donations.",
      },
      {
        question: "Can I play offline?",
        answer:
          "Once the page is loaded the game works offline and progress stays in the browser. Syncing with an account needs a connection.",
      },
    ],
  },
  size: {
    eyebrow: "Size",
    title: "Japanese crosswords 10×10",
    lead: "Four 10×10 puzzles: Sakura, Torii, Crane and Wave — 5–15 minutes each.",
    intro: [
      "A 10×10 grid is a comfortable size to learn the rules: few numbers, a readable picture, and mistakes are easy to spot and fix.",
    ],
    sections: [
      {
        title: "Why 10×10",
        text: "That is 100 cells: enough for a recognisable drawing, small enough to finish in one evening. It is a good first step into Japanese crosswords.",
      },
      {
        title: "How to solve",
        text: "Start with rows and columns where the numbers fill the line or almost fill it. Then mark empty cells: they narrow the options for neighbouring lines.",
      },
    ],
    faqTitle: "Questions about 10×10 puzzles",
    faq: [
      {
        question: "How many cells are in a 10×10 grid?",
        answer: "One hundred: ten rows and ten columns.",
      },
      {
        question: "Is this size hard?",
        answer:
          "No. 10×10 is a middle step: easier than 12×12 but more interesting than 8×8.",
      },
    ],
  },
  beginner: {
    eyebrow: "Beginners",
    title: "Japanese crosswords for beginners",
    lead: "Where to start, how to read the numbers and which mistakes are most common.",
    intro: [
      "A Japanese crossword needs no vocabulary and no trivia. You only need to understand the numbers and work step by step.",
    ],
    sections: [
      {
        title: "First steps",
        text: "Pick an 8×8 or 10×10 puzzle. Find a line where the numbers plus mandatory gaps fill the whole width: it is filled completely. Then look for lines where a group almost matches the size.",
        list: [
          "Lantern 8×8 is the shortest puzzle in the collection;",
          "Sakura and Torii 10×10 are simple pictures with clear clues;",
          "Crane and Wave 10×10 are the next step;",
          "Koi 12×12 is for when the rules already feel natural.",
        ],
      },
      {
        title: "Three rules",
        text: "That is enough to stop guessing.",
        list: [
          "Numbers are lengths of filled groups, not the total number of filled cells in a line.",
          "Groups are always separated by at least one empty cell.",
          "The order of numbers matches the order of groups: left to right and top to bottom.",
        ],
      },
      {
        title: "Common mistakes",
        text: "Beginners treat numbers as a total, forget the mandatory gap between groups and start guessing. Guessing almost always leads to a contradiction: return to a line that has only one option left.",
      },
    ],
    faqTitle: "Beginner questions",
    faq: [
      {
        question: "Which size should I start with?",
        answer:
          "8×8 or 10×10. On a 10×10 grid the picture is recognisable without taking hours.",
      },
      {
        question: "What if I get stuck?",
        answer:
          "Recount lines with only a few empty cells left and mark obviously empty cells. Tutorial puzzles can check for errors.",
      },
      {
        question: "Do I have to guess?",
        answer:
          "No. A Japanese crossword has a single solution that follows from logic. Guessing means a clue was missed.",
      },
    ],
  },
};

/** Страницы-посадочные, у которых одинаковый набор блоков. */
export type SeoLandingKey =
  | "hub"
  | "guide"
  | "notation"
  | "online"
  | "size"
  | "beginner";

export const seoContent: Record<SeoLocale, SeoContent> = { ru, en };
