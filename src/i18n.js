import { Fragment, createContext, createElement, useContext } from 'react'
import { MONTHS, WEEKDAYS, countTasks, emptyState, formatDay, monthName, toDate, weekdayName } from '../shared/model.js'
import { online } from './storage.js'

const line = (...parts) => createElement(Fragment, null, ...parts)
/** Keeps something the person wrote, in either language, from reordering the sentence around it. */
const own = (text) => `\u2068${text}\u2069`

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const enMonth = (day) => EN_MONTHS[Number(day.slice(5, 7)) - 1]
const enDay = (day) => EN_DAYS[toDate(day).getDay()]
const enDate = (day) => `${Number(day.slice(8))} ${enMonth(day)}`
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

const DEFAULT_INKS = emptyState().inks

export const TEXT = {
  ar: {
    phraseSource: 'من كتاب «الداء والدواء» لابن القيم',
    dir: 'rtl', name: 'حكايتي', other: 'English', otherLang: 'en',
    weekdays: WEEKDAYS, months: MONTHS, weekday: weekdayName, weekdayShort: weekdayName, month: monthName, date: formatDay,
    inks: DEFAULT_INKS,
    // frame
    tabs: { today: 'اليوم', year: 'السنة', review: 'مراجعة الشهر' },
    status: { saving: 'عم ينحفظ', saved: 'محفوظ', offline: 'مش محفوظ: البرنامج مسكّر. افتحه من أيقونته وبينحفظ لحاله' },
    failed: 'ما قدرنا نفتح الدفتر. افتح البرنامج من أيقونته، وبعدها جرّب مرة ثانية.',
    damaged: 'ملف الدفتر تالف وما غيّرنا فيه شي. بتلاقي نسخ يومية بمجلد data/backups: انسخ أحدث وحدة مكان data/hibr.json، وبعدها جرّب مرة ثانية.',
    retry: 'جرّب مرة ثانية',
    undo: 'تراجع', close: 'سكّر', settings: 'الإعدادات', pages: 'صفحات الدفتر',
    leave: 'سكّر الدفتر وارجع لصفحة الريشة',
    waiting: (n) => `${n} بانتظار جوابك`,
    unpaired: 'هالهاتف مش مربوط بالدفتر. على الكمبيوتر افتح الإعدادات، وامسح رمز «دفترك على الهاتف» من جديد.',
    // shared words
    left: (p) => line('ضايل ', p), leftText: (n) => `ضايل ${n}%`, leftOf: (title) => `ضايل من ${title}`,
    finished: 'خلصت', moved: 'أنجزت', notMoved: 'لسا ما أنجزت',
    remove: 'احذف', removeItem: (title) => `احذف: ${title}`,
    inkColour: 'لون الحبر', writeGoal: 'اكتب مهمة سنوية',
    // entrance
    leftOfYear: (p) => line('ضايل ', p, ' من مهام السنة'),
    dipQuill: 'اغمس الريشة وافتح حكايتك',
    // today
    today: 'اليوم', tomorrow: 'بكرا', yesterday: 'مبارح',
    repeat: { none: 'مرة وحدة', daily: 'كل يوم', weekly: 'كل أسبوع' },
    allDone: 'خلصت كل المهام', doneOf: (a, b) => `خلصت ${a} من ${b}`,
    weekBefore: 'قبل', weekBeforeLabel: 'الأسبوع اللي قبل', weekAfter: 'بعد', weekAfterLabel: 'الأسبوع اللي بعد', backToToday: 'ارجع لليوم',
    dayLabel: (day, a, b) => `${weekdayName(day)} ${formatDay(day)}${b ? `، خلص ${a} من ${b}` : ''}`,
    reviewTime: 'وقت المراجعة الشهرية.', reviewWaiting: (n) => `في ${countTasks(n)} من مهام السنة بانتظار جوابك: هل أنجزت شي منها؟`, answerNow: 'جاوب هلأ',
    late: (n) => `${countTasks(n)} من أيام فاتت لسا ما خلصت`, lateAsk: 'شو نعمل فيها؟', bringLate: 'انقلها كلها لليوم', broughtLate: 'انتقلت لصفحة اليوم', bringOne: 'لليوم', dropOne: 'اشطبها', doneLate: 'خلصتها',
    emptyToday: 'الصفحة فاضية. اكتب أول مهمة بالقلم تحت واضغط Enter.', emptyDay: 'ما في مهام بهاليوم. إذا بدك تخطط إله، اكتب مهمة بالقلم تحت.',
    done: (title) => `خلصت: ${title}`, editText: 'عدّل النص', taskText: 'نص المهمة', options: (title) => `خيارات: ${title}`,
    toTomorrow: 'لبكرا', toNextDay: 'لليوم اللي بعده',
    movedTo: (day) => `نقلناها ليوم ${weekdayName(day)} ${formatDay(day)}`,
    stopped: 'وقفنا المهمة من هاليوم وطالع. اللي قبله ضل محفوظ', removed: 'حذفنا المهمة',
    newTask: 'مهمة جديدة', repeatLabel: 'تكرار المهمة', plan: 'وقت أو هدف', time: 'الساعة', forGoal: 'بتقدّم أي هدف؟', noGoal: 'بدون هدف', amount: 'كم بتزيد كل مرة؟', noTime: 'شيل الوقت',
    editTask: 'عدّل المهمة', goalMoved: (title, left) => (left ? `تقدّم هدف «${own(title)}»، ضايل ${left}%` : `خلصت هدف «${own(title)}»`), askToday: 'شو بدك تنجز اليوم؟', askDay: (day) => `اكتب مهمة ليوم ${formatDay(day)}`, write: 'اكتب',
    notesToday: 'ملاحظات اليوم', notesOf: (day) => `ملاحظات ${formatDay(day)}`, notesHint: 'فكرة، شي صار معك، أو شي ما بدك تنساه', hasNote: '، فيه ملاحظات', otherNotes: (n) => `ملاحظات أيام ثانية (${n})`,
    yearLeft: 'الضايل من سنتك', noGoals: (year) => `لسا ما كتبت مهام لسنة ${year}. اكتب شي بدك تخلصه هالسنة، وكل شهر بنسألك وين وصلت.`, openYear: 'افتح صفحة السنة',
    // progress
    less: 'نقّص واحد', more: 'زيد واحد', reached: (title) => `كم وصلت بـ ${title}`, ofTarget: (n, unit) => `من ${n} ${own(unit)}`,
    wrongNumber: 'اكتب رقم، مثلاً 7. ضل الرقم القديم.',
    noSteps: 'ما في خطوات. اكتب أول خطوة عشان نحسب كم ضايل.', newStep: 'خطوة جديدة', addStep: 'ضيف خطوة', removeStep: (title) => `احذف خطوة: ${title}`, removedStep: 'حذفنا الخطوة',
    // goal form
    editGoal: 'عدّل المهمة', newGoal: (year) => `مهمة جديدة لسنة ${year}`,
    askGoal: 'شو بدك تنجز؟', goalExample: 'أقرأ 12 كتاب', measure: 'كيف بنحسب كم ضايل؟', byNumber: 'رقم بدي أوصله', bySteps: 'خطوات بدي أخلصها',
    target: 'الرقم', unit: 'شو بنعد؟', unitExample: 'كتاب', stepsLabel: 'الخطوات، كل خطوة بسطر', stepsExample: 'أختار الفكرة\nأصمم قاعدة البيانات\nأبني الواجهة',
    needTitle: 'اكتب اسم المهمة.', needTarget: 'اكتب الرقم اللي بدك توصله، مثلاً 12.', needSteps: 'اكتب خطوة وحدة على الأقل، عشان نقدر نحسب كم ضايل.',
    saveEdit: 'احفظ التعديل', saveGoal: 'اكتبها بالدفتر',
    // year
    monthAnswers: 'أجوبة المراجعة الشهرية', noAnswer: 'بدون جواب', answersLog: 'أجوبة الشهور', comma: '، ',
    yearDone: 'خلصت كل مهام السنة', leftOfGoals: (p) => line('ضايل ', p, ' من مهامك'), elapsed: (p) => line('ومضى من السنة ', p),
    emptyYear: (year) => `ما في مهام بسنة ${year}. اكتب مهمة وحدد رقم أو خطوات، وبنحسبلك كم ضايل منها.`,
    carry: (year) => `انقل الضايل لسنة ${year}`, carried: (year) => `كتبنا الضايل منها بسنة ${year}`, edit: 'عدّل', removedGoal: 'حذفنا المهمة السنوية',
    // review
    reviewOf: (month) => `مراجعة ${month}`, question: (title, month) => `هل أنجزت شي من «${own(title)}» بشهر ${month}؟`,
    allFinished: 'خلصت كلها', yes: 'نعم، أنجزت', no: 'لسا ما أنجزت', keepAnswer: 'خلّي الجواب القديم', remindTomorrow: 'ذكّرني بكرا', willRemind: 'بنذكّرك بكرا',
    whereNow: 'وين وصلت؟', whatMoved: 'شو أنجزت؟ (اختياري)', whatStopped: 'شو اللي وقّفك؟ (اختياري)', smallStep: 'خطوة صغيرة نحطها بمهام بكرا (اختياري)', saveAnswer: 'احفظ الجواب',
    savedWithStep: 'حفظنا جوابك، والخطوة صارت بمهام بكرا', savedAnswer: 'حفظنا جوابك',
    reviewNoGoals: 'المراجعة بتسألك كل شهر عن مهامك السنوية، ولسا ما كتبت ولا وحدة.', allAnswered: 'جاوبت على كل شي هالشهر',
    nothingDue: 'ما في أسئلة هلأ. بنسألك عن كل مهمة من أول الشهر اللي بعد ما تكتبها.', early: 'راجع قبل الموعد', yourAnswers: 'أجوبتك هالشهر', changeAnswer: 'غيّر الجواب',
    // new year
    newYear: (year) => `شو بدك تكمّل من ${year}؟`, carryOn: 'كمّلها', letGo: 'اتركها', carryAll: 'كمّلها كلها', leftBehind: (year) => `تركناها بصفحة ${year}`,
    // settings
    reminderTitle: 'التذكير اليومي', reminderHelp: 'إشعار من Windows بمهام اليوم والمراجعة الشهرية. إذا كان الجهاز مطفي وقتها، بيطلع لما تشغّله.',
    reminderOn: 'ذكّرني كل يوم الساعة', reminderTime: 'وقت التذكير', reminderTest: 'جرّب التذكير', lead: 'ذكّرني بالمهمة اللي إلها وقت', leads: { none: 'لا تذكّرني', 0: 'بوقتها', 5: 'قبل 5 دقايق', 10: 'قبل 10 دقايق', 30: 'قبل نص ساعة', 60: 'قبل ساعة' },
    reminderSent: 'بعتنا التذكير. إذا ما شفته، تأكد إن وضع «عدم الإزعاج» مطفي بـWindows.', reminderFailed: 'ما قدرنا نطلّع التذكير. تأكد إن البرنامج شغّال وإن إشعارات حكايتي مسموحة بإعدادات Windows.',
    inkMeaning: 'شو بيعني كل لون؟', inkLabel: { blue: 'اسم الحبر الأزرق', black: 'اسم الحبر الأسود', red: 'اسم الحبر الأحمر', green: 'اسم الحبر الأخضر' },
    saveNames: 'احفظ الأسماء', needNames: 'كل لون لازم يكون إله اسم.', savedNames: 'حفظنا أسماء الألوان',
    copyTitle: 'نسخة من دفترك', copyHelp: 'دفترك محفوظ على جهازك فقط. نزّل نسخة قبل ما تغيّر الجهاز.', downloadCopy: 'نزّل نسخة', restoreCopy: 'رجّع نسخة',
    notACopy: 'هالملف مش نسخة من حكايتي، وما غيّرنا شي بدفترك.',
    copyHolds: (tasks, goals) => `النسخة فيها ${countTasks(tasks)} و${goals} من مهام السنة. رح تيجي مكان كل اللي بدفترك هلأ.`,
    phoneTitle: 'دفترك على الهاتف', phoneHelp: 'افتح نفس الدفتر من هاتفك. لازم الهاتف والكمبيوتر يكونوا على نفس الواي فاي، والكمبيوتر شغّال.',
    phoneOpen: 'اربط هاتفي', phoneClose: 'افصل كل الهواتف', phoneCode: 'رمز ربط الهاتف', phoneFailed: 'ما قدرنا نفتح الربط. سكّر البرنامج وافتحه، وبعدها جرّب مرة ثانية.', phoneNoWifi: 'الكمبيوتر مش موصول بشبكة. شبكه على الواي فاي وافتح الإعدادات من جديد.',
    phoneSteps: ['افتح كاميرا الهاتف ووجّهها على الرمز، وبعدها افتح الرابط.', 'من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية» عشان يصير إله أيقونة.', 'إذا سألك Windows عن الشبكة، اسمح لـNode.js.'],
    phoneCare: 'أي حدا معه هالرمز وموصول على شبكتك بيقدر يقرأ دفترك ويكتب فيه. لا تبعته لحدا، واربط على واي فاي البيت بس.',
    replace: 'استبدل دفتري فيها', keepMine: 'خلّي دفتري متل ما هو', replaced: 'رجّعنا النسخة بدل الدفتر الحالي',
    // the public version
    installTitle: 'نزّل حكايتي كتطبيق', installHelp: 'بيصير إلها أيقونة على جهازك، وبتفتح حتى بدون إنترنت.', install: 'نزّل التطبيق',
    installPhone: 'آيفون: من Safari اضغط زر المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية». أندرويد والكمبيوتر: من قائمة المتصفح اختار «تثبيت التطبيق».',
    allowNotices: 'اسمح بالإشعارات', noticesBlocked: 'الإشعارات ممنوعة لحكايتي. اسمح فيها من إعدادات المتصفح. على الآيفون لازم تنزّل التطبيق أول.',
    inApp: 'إنت فاتح حكايتي من جوّا تطبيق ثاني. افتحها بمتصفح هاتفك (من قائمة الثلاث نقاط) قبل ما تكتب، عشان يضل دفترك محفوظ.',
    online: {
      status: { saving: 'عم ينحفظ', saved: 'محفوظ', offline: 'مش محفوظ: ما في مساحة بالمتصفح. نزّل نسخة من الإعدادات' },
      failed: 'المتصفح مانع الحفظ، فما قدرنا نفتح دفترك. اطلع من وضع التصفح الخاص وجرّب مرة ثانية.',
      damaged: 'الدفتر المحفوظ بهالمتصفح تالف. امسح بيانات هالموقع من إعدادات المتصفح، وبعدها رجّع آخر نسخة نزّلتها.',
      reminderSent: 'بعتنا إشعار تجربة. إذا ما شفته، تأكد إن جهازك مش على وضع عدم الإزعاج.',
      reminderHelp: 'إشعار بمهام اليوم والمراجعة الشهرية. بيوصلك طول ما حكايتي مفتوحة على جهازك.',
      copyHelp: 'دفترك إلك وحدك: محفوظ بهالمتصفح على جهازك، وما بينبعت لأي مكان. إذا مسحت بيانات المتصفح بيروح، فنزّل نسخة كل فترة. وبتقدر ترجّع النسخة على جهاز ثاني.',
    },
  },

  en: {
    phraseSource: 'From “The Disease and the Cure” by Ibn al-Qayyim',
    dir: 'ltr', name: 'My Story', other: 'العربية', otherLang: 'ar',
    weekdays: EN_DAYS, months: EN_MONTHS, weekday: enDay, weekdayShort: (day) => enDay(day).slice(0, 3), month: enMonth, date: enDate,
    inks: { blue: 'Study', black: 'Work', red: 'Urgent', green: 'Personal' },
    tabs: { today: 'Today', year: 'Year', review: 'Monthly review' },
    status: { saving: 'Saving', saved: 'Saved', offline: 'Not saved: My Story is closed. Open it from its icon and it will save by itself' },
    failed: 'The notebook could not be opened. Open My Story from its icon, then try again.',
    damaged: 'The notebook file is damaged, and nothing in it was changed. There are daily copies in data/backups: copy the newest one over data/hibr.json, then try again.',
    retry: 'Try again',
    undo: 'Undo', close: 'Close', settings: 'Settings', pages: 'Notebook pages',
    leave: 'Close the notebook and go back to the quill',
    waiting: (n) => `${n} waiting for your answer`,
    unpaired: 'This phone is not connected to the notebook. On the computer, open Settings and scan the “Your notebook on your phone” code again.',
    left: (p) => line(p, ' left'), leftText: (n) => `${n}% left`, leftOf: (title) => `Left of ${title}`,
    finished: 'Finished', moved: 'Made progress', notMoved: 'Not yet',
    remove: 'Delete', removeItem: (title) => `Delete: ${title}`,
    inkColour: 'Ink colour', writeGoal: 'Write a yearly goal',
    leftOfYear: (p) => line(p, ' of this year’s goals left'),
    dipQuill: 'Dip the quill to begin',
    today: 'Today', tomorrow: 'Tomorrow', yesterday: 'Yesterday',
    repeat: { none: 'Once', daily: 'Every day', weekly: 'Every week' },
    allDone: 'All tasks done', doneOf: (a, b) => `${a} of ${b} done`,
    weekBefore: 'Back', weekBeforeLabel: 'Previous week', weekAfter: 'Next', weekAfterLabel: 'Next week', backToToday: 'Go to today',
    dayLabel: (day, a, b) => `${enDay(day)} ${enDate(day)}${b ? `, ${a} of ${b} done` : ''}`,
    reviewTime: 'Time for your monthly review.', reviewWaiting: (n) => `${count(n, 'yearly goal')} waiting for your answer: did you make any progress?`, answerNow: 'Answer now',
    late: (n) => `${count(n, 'task')} left over from earlier days`, lateAsk: 'What should happen to them?', bringLate: 'Move all to today', broughtLate: 'Moved to today', bringOne: 'Today', dropOne: 'Drop it', doneLate: 'I did it',
    emptyToday: 'This page is empty. Write your first task in the pen below and press Enter.', emptyDay: 'No tasks on this day. To plan it, write a task in the pen below.',
    done: (title) => `Done: ${title}`, editText: 'Edit the text', taskText: 'Task text', options: (title) => `Options: ${title}`,
    toTomorrow: 'Tomorrow', toNextDay: 'Next day',
    movedTo: (day) => `Moved to ${enDay(day)} ${enDate(day)}`,
    stopped: 'The task stops from this day on. Earlier days are kept', removed: 'Task deleted',
    newTask: 'New task', repeatLabel: 'Repeat the task', plan: 'Time or goal', time: 'Time', forGoal: 'Which goal does it move?', noGoal: 'No goal', amount: 'How much each time?', noTime: 'Remove the time',
    editTask: 'Edit task', goalMoved: (title, left) => (left ? `“${own(title)}” moved forward, ${left}% left` : `You finished “${own(title)}”`), askToday: 'What’s on for today?', askDay: (day) => `Write a task for ${enDate(day)}`, write: 'Write',
    notesToday: 'Today’s notes', notesOf: (day) => `Notes for ${enDate(day)}`, notesHint: 'An idea, something that happened, or something to remember', hasNote: ', has notes', otherNotes: (n) => `Notes from other days (${n})`,
    yearLeft: 'Left of your year', noGoals: (year) => `No goals for ${year} yet. Write something you want to finish this year, and every month you’ll be asked how far you got.`, openYear: 'Open the year page',
    less: 'One less', more: 'One more', reached: (title) => `How far you are in ${title}`, ofTarget: (n, unit) => `of ${n} ${own(unit)}`,
    wrongNumber: 'Write a number, such as 7. The old number was kept.',
    noSteps: 'No steps. Write the first one so we can work out how much is left.', newStep: 'New step', addStep: 'Add step', removeStep: (title) => `Delete step: ${title}`, removedStep: 'Step deleted',
    editGoal: 'Edit goal', newGoal: (year) => `New goal for ${year}`,
    askGoal: 'What do you want to achieve?', goalExample: 'Read 12 books', measure: 'How do we measure what’s left?', byNumber: 'A number to reach', bySteps: 'Steps to finish',
    target: 'Number', unit: 'What are we counting?', unitExample: 'books', stepsLabel: 'Steps, one per line', stepsExample: 'Choose the idea\nDesign the database\nBuild the interface',
    needTitle: 'Write a name for the goal.', needTarget: 'Write the number you want to reach, such as 12.', needSteps: 'Write at least one step, so we can work out how much is left.',
    saveEdit: 'Save changes', saveGoal: 'Write it in the notebook',
    monthAnswers: 'Monthly review answers', noAnswer: 'no answer', answersLog: 'Answers by month', comma: ', ',
    yearDone: 'All of this year’s goals are finished', leftOfGoals: (p) => line(p, ' of your goals left'), elapsed: (p) => line(p, ' of the year has passed'),
    emptyYear: (year) => `No goals in ${year}. Write one with a number or steps, and you’ll see how much of it is left.`,
    carry: (year) => `Carry what’s left to ${year}`, carried: (year) => `What’s left is now a goal in ${year}`, edit: 'Edit', removedGoal: 'Goal deleted',
    reviewOf: (month) => `${month} review`, question: (title, month) => `Did you make progress on “${own(title)}” in ${month}?`,
    allFinished: 'All finished', yes: 'Yes, I did', no: 'Not yet', keepAnswer: 'Keep the old answer', remindTomorrow: 'Remind me tomorrow', willRemind: 'We’ll remind you tomorrow',
    whereNow: 'How far are you now?', whatMoved: 'What did you get done? (optional)', whatStopped: 'What held you back? (optional)', smallStep: 'A small step to add to tomorrow’s tasks (optional)', saveAnswer: 'Save answer',
    savedWithStep: 'Answer saved, and the step is in tomorrow’s tasks', savedAnswer: 'Answer saved',
    reviewNoGoals: 'The review asks about your yearly goals every month, and you haven’t written any yet.', allAnswered: 'You’ve answered everything this month',
    nothingDue: 'No questions right now. You’ll be asked about each goal from the month after you write it.', early: 'Review early', yourAnswers: 'Your answers this month', changeAnswer: 'Change answer',
    newYear: (year) => `What will you carry on from ${year}?`, carryOn: 'Carry on', letGo: 'Leave it', carryAll: 'Carry on with all', leftBehind: (year) => `It stays on the ${year} page`,
    reminderTitle: 'Daily reminder', reminderHelp: 'A Windows notification with today’s tasks and the monthly review. If the computer is off at that time, it shows when you turn it on.',
    reminderOn: 'Remind me every day at', reminderTime: 'Reminder time', reminderTest: 'Try the reminder', lead: 'Remind me of a task that has a time', leads: { none: 'Never', 0: 'At its time', 5: '5 minutes before', 10: '10 minutes before', 30: 'Half an hour before', 60: 'An hour before' },
    reminderSent: 'Reminder sent. If you didn’t see it, check that Do not disturb is off in Windows.', reminderFailed: 'The reminder could not be shown. Check that the program is running and that notifications from it are allowed in Windows settings.',
    inkMeaning: 'What does each colour mean?', inkLabel: { blue: 'Name of the blue ink', black: 'Name of the black ink', red: 'Name of the red ink', green: 'Name of the green ink' },
    saveNames: 'Save names', needNames: 'Every colour needs a name.', savedNames: 'Colour names saved',
    copyTitle: 'A copy of your notebook', copyHelp: 'Your notebook is saved on this computer only. Download a copy before you change computers.', downloadCopy: 'Download a copy', restoreCopy: 'Restore a copy',
    notACopy: 'This file is not a My Story copy, and nothing in your notebook was changed.',
    copyHolds: (tasks, goals) => `This copy holds ${count(tasks, 'task')} and ${count(goals, 'yearly goal')}. It will replace everything in your notebook now.`,
    phoneTitle: 'Your notebook on your phone', phoneHelp: 'Open this same notebook from your phone. The phone and the computer must be on the same Wi-Fi, with the computer on.',
    phoneOpen: 'Connect my phone', phoneClose: 'Disconnect all phones', phoneCode: 'Code to connect a phone', phoneFailed: 'The connection could not be opened. Close My Story, open it again and retry.', phoneNoWifi: 'The computer is not on a network. Connect it to Wi-Fi, then open Settings again.',
    phoneSteps: ['Point the phone’s camera at the code, then open the link.', 'In the browser’s menu, choose “Add to Home Screen” to give it an icon.', 'If Windows asks about the network, allow Node.js.'],
    phoneCare: 'Anyone who has this code and is on your network can read and write in your notebook. Don’t send it to anyone, and connect on your home Wi-Fi only.',
    replace: 'Replace my notebook', keepMine: 'Keep my notebook as it is', replaced: 'Your notebook was replaced with the copy',
    installTitle: 'Get My Story as an app', installHelp: 'It gets an icon on your device and opens even without internet.', install: 'Install the app',
    installPhone: 'iPhone: in Safari, tap Share, then “Add to Home Screen”. Android and computers: choose “Install app” in the browser’s menu.',
    allowNotices: 'Allow notifications', noticesBlocked: 'Notifications are blocked for My Story. Allow them in the browser’s settings. On iPhone, install the app first.',
    inApp: 'You opened My Story inside another app. Open it in your phone’s browser (from the three-dot menu) before you write, so that your notebook stays saved.',
    online: {
      status: { saving: 'Saving', saved: 'Saved', offline: 'Not saved: the browser is out of space. Download a copy from Settings' },
      failed: 'The browser is blocking storage, so your notebook could not be opened. Leave private browsing and try again.',
      damaged: 'The notebook saved in this browser is damaged. Clear this site’s data in the browser’s settings, then restore the last copy you downloaded.',
      reminderSent: 'Test notification sent. If you didn’t see it, check that your device is not on Do not disturb.',
      reminderHelp: 'A notification with today’s tasks and the monthly review. It reaches you as long as My Story is open on your device.',
      copyHelp: 'Your notebook is yours alone: it is saved in this browser on your device and is never sent anywhere. Clearing the browser’s data deletes it, so download a copy now and then. You can restore the copy on another device.',
    },
  },
}

const KEY = 'hibr-lang'
const firstLang = () => (online && !navigator.language.startsWith('ar') ? 'en' : 'ar')
export const savedLang = () => { try { return TEXT[localStorage.getItem(KEY)] ? localStorage.getItem(KEY) : firstLang() } catch { return firstLang() } }
export const textOf = (lang) => (online ? { ...TEXT[lang], ...TEXT[lang].online } : TEXT[lang])
export function applyLang(lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = TEXT[lang].dir
  try { localStorage.setItem(KEY, lang) } catch { /* private mode: the choice lasts until the page is closed */ }
}

export const LangContext = createContext(null)
/** { lang, t, switchLang } */
export const useLang = () => useContext(LangContext)

/** The four starting names follow the language; a name the person chose stays as written. */
export const inkName = (inks, k, t) => (inks[k] === DEFAULT_INKS[k] ? t.inks[k] : inks[k])
export const storedInkName = (name, k, t) => (name === t.inks[k] ? DEFAULT_INKS[k] : name)

/** Direction of a text field: follows what is written, or the page while it is empty. */
export const textDir = (value) => (value ? 'auto' : undefined)
