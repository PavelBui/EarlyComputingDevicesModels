/* Quiz for the Antikythera mechanism page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What does the lower spiral dial on the back of the mechanism (the Saros dial) help to predict?',
      options: ['The dates of the Panhellenic games', 'The phases of the Moon in each month', 'Eclipses of the Sun and the Moon', 'The positions of the planets'],
      answer: 2,
      explain: 'The Saros dial covers 223 lunar months; months with an eclipse carry glyphs: Σ for the Moon and Η for the Sun.'
    },
    {
      q: 'The upper back spiral (the Metonic dial) is based on which relation?',
      options: ['235 lunar months take almost exactly 19 years', '223 lunar months take almost exactly 18 years', '12 lunar months take exactly one solar year', '365 days make 12 months of 30 days plus 5 days'],
      answer: 0,
      explain: 'The Metonic calendar fits 235 lunar months into 19 years; the pointer runs along the spiral in 5 turns.'
    },
    {
      q: 'Why does the model’s Moon pointer sometimes move faster and sometimes slower?',
      options: ['The crank is turned at an uneven speed', 'Pin-and-slot gears imitate the Moon’s uneven motion', 'The gear teeth were cut by hand and are uneven', 'The Sun pointer pulls the Moon pointer behind it'],
      answer: 1,
      explain: 'Two gears joined by a pin and a slot make the Moon run faster near perigee and slower near apogee, as Hipparchus’ theory described.'
    },
    {
      q: 'How was the Antikythera mechanism discovered?',
      options: ['It was dug up in the ruins of a temple in Athens', 'It was kept in a medieval monastery library', 'It was found in a tomb on the island of Rhodes', 'Sponge divers recovered it from an ancient shipwreck'],
      answer: 3,
      explain: 'In 1900–1901 sponge divers raised finds from a Roman-era wreck off Antikythera; in 1902 Valerios Stais noticed a gear wheel in one of the lumps of bronze.'
    },
    {
      q: 'Why is the mechanism often called the first analogue computer?',
      options: ['It stored numbers as rows of beads', 'It represented numbers by wheel angles and computed with gear ratios', 'It printed astronomical tables on papyrus', 'It was controlled by a sequence of punched plates'],
      answer: 1,
      explain: 'Quantities are shown by the angles of wheels, and gear ratios encode astronomical periods, for example 254 turns of the Moon in 19 years.'
    }
  ],
  ru: [
    {
      q: 'Что помогает предсказывать нижняя спираль на задней стороне механизма (циферблат Сароса)?',
      options: ['Даты общегреческих игр', 'Фазы Луны в каждом месяце', 'Солнечные и лунные затмения', 'Положения планет'],
      answer: 2,
      explain: 'Циферблат Сароса охватывает 223 лунных месяца; месяцы с затмением отмечены знаками: Σ — для Луны, Η — для Солнца.'
    },
    {
      q: 'На каком соотношении основана верхняя спираль задней стороны (метонов циферблат)?',
      options: ['235 лунных месяцев почти точно равны 19 годам', '223 лунных месяца почти точно равны 18 годам', '12 лунных месяцев точно равны солнечному году', '365 дней — это 12 месяцев по 30 дней и ещё 5 дней'],
      answer: 0,
      explain: 'Метонов календарь укладывает 235 лунных месяцев в 19 лет; стрелка проходит спираль за 5 витков.'
    },
    {
      q: 'Почему стрелка Луны в модели движется то быстрее, то медленнее?',
      options: ['Рукоятку вращают с неравномерной скоростью', 'Шестерни со штифтом и прорезью воспроизводят неравномерное движение Луны', 'Зубья нарезаны вручную и получились неровными', 'Стрелка Солнца тянет стрелку Луны за собой'],
      answer: 1,
      explain: 'Две шестерни, соединённые штифтом и прорезью, ускоряют Луну у перигея и замедляют у апогея — как в теории Гиппарха.'
    },
    {
      q: 'Как был найден Антикитерский механизм?',
      options: ['Его раскопали в руинах храма в Афинах', 'Он хранился в библиотеке средневекового монастыря', 'Его нашли в гробнице на острове Родос', 'Ловцы губок подняли его с древнего затонувшего корабля'],
      answer: 3,
      explain: 'В 1900–1901 годах ловцы губок подняли находки с затонувшего корабля римской эпохи у Антикитеры; в 1902 году Валериос Стаис заметил в куске бронзы зубчатое колесо.'
    },
    {
      q: 'Почему механизм часто называют первым аналоговым компьютером?',
      options: ['Он хранил числа в виде рядов косточек', 'Он представлял числа углами поворота колёс и вычислял передаточными отношениями', 'Он печатал астрономические таблицы на папирусе', 'Им управляла последовательность перфорированных пластин'],
      answer: 1,
      explain: 'Величины показаны углами поворота колёс, а передаточные отношения кодируют астрономические периоды, например 254 оборота Луны за 19 лет.'
    }
  ]
};
