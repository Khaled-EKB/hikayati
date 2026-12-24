// One quotation for every date of the year, 29 February included: "Arabic | English".
// The Arabic is taken word for word from Ibn al-Qayyim's (d. 1350) "الداء والدواء", also known as "الجواب الكافي",
// as published on Arabic Wikisource; only diacritics, punctuation, spelling of hamza and clear misprints were touched.
// Some are sayings the author himself quotes from others. The English is our own translation.
// Each block is a month and each line is a day, so a quotation can be found by its date.
const MONTHS = [
  // January
  `استقبل بقية عمره بالخير والطاعة، ثم أحسن الظن. | Meet the rest of your life with good and obedience, and then think well of God.
الدعاء من أنفع الأدوية، وهو عدو البلاء، يدافعه ويعالجه. | Supplication is among the most useful of remedies. It is the enemy of affliction: it repels it and heals it.
الرجاء شيء، والأماني شيء آخر. | Hope is one thing, and wishful thinking is another.
من اتقى الله جعل له من أمره يسرًا. | Whoever is mindful of God, He makes their affairs easy.
للعقل نورًا، والمعصية تطفئ نور العقل. | The mind has a light, and sin puts out the light of the mind.
أحلام نوم أو كظل زائل، إن اللبيب بمثلها لا يخدع. | Dreams of sleep, or a fading shadow: the wise are not deceived by the like of these.
الذنوب أمراض القلوب وداؤها، ولا دواء لها إلا تركها. | Sins are the sicknesses of hearts, and there is no cure for them but leaving them.
ما ظلم العبد ربه، ولكن ظلم نفسه. | The servant did not wrong the Lord, but wronged their own self.
لا مقرب لمن باعد، ولا مبعد لمن قرب. | None can bring near the one He keeps away, and none can push away the one He brings near.
التوبة تمحو أثر الذنب، وتجعل وجوده كعدمه. | Repentance wipes out the trace of a sin and makes it as if it had never been.
فرطت في الزرع وقت البذر من سفه، فكيف عند حصاد الناس تدركه؟ | You foolishly neglected to plant at sowing time, so how will you catch up when people harvest?
الغضب جمرة في قلب ابن آدم، والشهوة نار تثور من قلبه. | Anger is an ember in the human heart, and desire is a fire that rises from it.
قد جعل الله سبحانه لكل شيء سببًا، وآفة تبطله. | God has given everything a cause that brings it and a flaw that ruins it.
لا تقر العين، ولا يهدأ القلب، ولا تطمئن النفس إلا بإلهها ومعبودها. | The eye finds no comfort, the heart no calm and the soul no peace except in its God.
ليس العبد أحوج إلى شيء منه إلى هذه الدعوة، وليس شيء أنفع منها. | A person needs nothing more than the prayer for the straight path, and nothing is more useful.
العارف ابن وقته، فإن أضاعه ضاعت عليه مصالحه كلها. | The one who knows is a child of the moment: if they waste it, all their good is lost.
العاقبة للتقوى، والعاقبة للمتقين. | The good end belongs to mindfulness of God, and to those who are mindful of Him.
تنقلب عادته عبادة، ومباحاته طاعات. | One’s habits turn into worship, and ordinary acts into obedience.
أنت القتيل بكل من أحببته، فاختر لنفسك في الهوى من تصطفي. | Whatever you love will be your undoing, so choose well whom you give your love.
أعقل الناس من آثر لذة نفسه وراحته في الآجلة الدائمة على العاجلة المنقضية الزائلة. | The wisest person prefers lasting joy and rest to come over what is quick, passing and fading.
لا يستعان في الشدائد إلا به، ولا يلتجأ إلا إليه. | In hardship help is sought only from Him, and refuge is taken only with Him.
هذه المحبة هي أصل السعادة ورأسها. | Loving God alone is the root of happiness and its crown.
الدين هو الطاعة والعبادة والخلق. | Religion is obedience, worship and character.
كل لذة أعانت على لذة الآخرة وأوصلت إليها لم يذم تناولها، بل يحمد. | Any pleasure that helps towards the joy of the hereafter is not blamed but praised.
من أحب حبيبًا كان كلامه وحديثه أحب شيء إليه. | Whoever loves someone loves their words and their talk most of all.
الإخلاص أن يخلص لله في أفعاله وأقواله وإرادته ونيته. | Sincerity is to be purely for God in one’s deeds, words, will and intention.
لو تمكن وقار الله وعظمته في قلب العبد لما تجرأ على معاصيه. | If reverence for God’s greatness were firm in the heart, one would not dare to disobey Him.
ليس شيء من الأسباب أنفع من الدعاء، ولا أبلغ في حصول المطلوب. | No means is more useful than supplication, nor better at reaching what is sought.
كل راج خائف، والسائر على الطريق إذا خاف أسرع السير مخافة الفوات. | Everyone who hopes also fears, and a traveller who fears to miss the way quickens the pace.
الطاعة نور، والمعصية ظلمة، وكلما قويت الظلمة ازدادت حيرته. | Obedience is light and sin is darkness, and the deeper the darkness, the greater the confusion.
أشرف الناس وأعلاهم قدرًا وهمة أشدهم غيرة على نفسه وخاصته. | The noblest people, highest in worth and ambition, are those who guard themselves and their own most closely.`,
  // February
  `الإيمان سبب جالب لكل خير، وكل خير في الدنيا والآخرة فسببه الإيمان. | Faith brings every good, and every good in this world and the next has faith as its cause.
القلوب لا تعطى مناها حتى تصل إلى مولاها، ولا تصل إلى مولاها حتى تكون صحيحة سليمة. | Hearts are not given their wish until they reach their Lord, and they do not reach Him until they are sound.
الغفلة توجب الوحشة. | Heedlessness brings loneliness.
في رضاه قرة العيون، وسرور النفوس، وحياة القلوب، ولذة الأرواح. | In His pleasure is the comfort of eyes, the joy of souls, the life of hearts and the delight of spirits.
من التائبين من يعود إلى أرفع من درجته. | Some who repent return to a rank higher than the one they had.
كمال الإنسان مداره في أصلين: معرفة الحق من الباطل، وإيثاره عليه. | Human perfection turns on two things: telling truth from falsehood, and choosing truth over it.
من العجائب أن العبد يسعى بنفسه في هوان نفسه، وهو يزعم أنه لها مكرم. | It is strange that a person works to humiliate their own self while claiming to honour it.
إذا أراد حفظ نعمته على عبده ألهمه رعايتها بطاعته فيها. | When God wants to keep a blessing with His servant, He inspires them to care for it by obeying Him in it.
من قرت عينه بالله قرت به كل عين. | Whoever finds comfort in God becomes a comfort to every eye.
سكر الهوى وحب الدنيا لا يصحو صاحبه إلا إذا سكر في عسكر الأموات. | Whoever is drunk on whims and love of this world wakes only among the ranks of the dead.
جميع المصالح إنما تنشأ من الوقت. | All that is good for you grows out of time.
القلب لوح فارغ، والخواطر نقوش تنقش فيه. | The heart is a blank tablet, and thoughts are the writing carved on it.
ما أنزل الله سبحانه من داء إلا وأنزل له دواء. | God has sent down no disease without sending down a cure for it.
من لم يكن إلهه مالكه ومولاه كان إلهه هواه. | Whoever does not take their Master as their god has their own whims for a god.
رأيتهم جميعهم إنما يسعون في دفع الهم والغم عن نفوسهم. | I saw that all of them only strive to drive worry and sorrow from themselves.
لا يخاف سواه، ولا يرجى سواه، ولا يتوكل إلا عليه. | None but Him is feared, none but Him is hoped in, and none but Him is relied on.
العبادة لا تصلح إلا له وحده. | Worship is right for Him alone.
دين العبد لله به إنما يقبل إذا كان عن محبة ورضا. | A person’s devotion to God is accepted only when it comes from love and contentment.
أعظم نعيم الآخرة ولذاتها النظر إلى وجه الله جل جلاله. | The greatest bliss and joy of the hereafter is to look upon the face of God.
لو طهرت قلوبنا لما شبعت من كلام الله. | If our hearts were pure, they would never have enough of the words of God.
أزمة الأمور كلها بيديه، ومرجعها إليه، فما شاء كان، وما لم يشأ لم يكن. | The reins of all things are in His hands and they return to Him. What He wills is, and what He does not will is not.
لا يزال العبد يعاني الطاعة ويألفها ويحبها ويؤثرها حتى يرسل الله سبحانه برحمته عليه الملائكة. | A person keeps working at obedience, growing used to it, loving it and choosing it, until God in His mercy sends angels to help.
إني لا أحمل هم الإجابة، ولكن هم الدعاء. | I do not carry the worry of being answered, only the worry of asking.
الرجاء والخوف النافع هو ما اقترن به العمل. | The hope and fear that help are those joined to action.
إن للحسنة ضياء في الوجه، ونورًا في القلب، وسعة في الرزق، وقوة في البدن. | A good deed brings brightness to the face, light to the heart, ample provision and strength of body.
الله سبحانه مع شدة غيرته يحب أن يعتذر إليه عبده، ويقبل عذر من اعتذر إليه. | God loves that His servant should seek His pardon, and He accepts whoever does.
القلب إنما يسير إلى الله بقوته. | The heart travels to God only by its strength.
هواها مرضها، وشفاؤها مخالفته. | The heart’s whims are its sickness, and its healing is to oppose them.
الحياء مشتق من الحياة. | In Arabic, the word for modesty comes from the word for life.`,
  // March
  `إن تولاه الله لم يقدر عليه الشيطان. | If God takes someone into His care, Satan has no power over them.
يصير بعد التوبة خيرًا منه قبل الخطيئة. | After repentance a person may become better than before the mistake.
بالصبر واليقين نالوا الإمامة في الدين. | Through patience and certainty they attained leadership in faith.
ألا رب مهين لنفسه وهو يزعم أنه لها مكرم. | How many a person degrades their own self while claiming to honour it.
إن ذكر الله وكبره وحمده وهلله طرد الملك الشيطان وتولاه. | If one remembers God, exalts Him and praises Him, the angel drives Satan away and takes them into its care.
من لم تقر عينه بالله تقطعت نفسه على الدنيا حسرات. | Whoever does not find comfort in God is torn by regrets over this world.
كل الحوادث مبداها من النظر، ومعظم النار من مستصغر الشرر. | All troubles begin with a glance, and most fires come from a spark thought small.
متى أضاع الوقت لم يستدركه أبدًا. | Once time is wasted, it can never be recovered.
إن لم يفرغ القلب من الخواطر الردية لم يستقر فيه الخواطر النافعة. | If the heart is not emptied of bad thoughts, good ones will not settle in it.
ليس للعبد في دنياه وآخرته أنفع من امتثال أوامر ربه تبارك وتعالى. | Nothing helps a person more, in this life and the next, than doing what their Lord commands.
اللهم زينا بزينة الإيمان، واجعلنا هداة مهتدين. | O God, adorn us with the beauty of faith, and make us guides who are rightly guided.
إن فاته حظه من الدنيا فقد ظفر بالحظ العالي الذي لا فوت معه. | If one misses a share of this world, one has won the higher share that is never lost.
هي كلمة الإسلام، ومفتاح دار السلام. | “There is no god but God” is the word of Islam and the key to the Home of Peace.
ليس شيء يحب لذاته من كل وجه إلا الله وحده. | Nothing is loved for itself in every way except God alone.
هو سبحانه يحب صفاته وأسماءه، ويحب من يحبها. | God loves His attributes and His names, and He loves those who love them.
أطيب ما في الدنيا معرفته سبحانه ومحبته، وألذ ما في الجنة رؤيته ومشاهدته. | The sweetest thing in this world is to know and love Him, and the greatest joy in Paradise is to see Him.
كيف يشبع المحب من كلام من هو غاية مطلوبه؟ | How could the one who loves have enough of the words of the One they seek above all?
إذا فتح لعبده باب رحمته لم يمسكها أحد. | When He opens the door of His mercy to a servant, no one can hold it back.
لو عطل المحسن الطاعة لضاقت عليه نفسه، وضاقت عليه الأرض بما رحبت. | If those who do good stopped obeying God, their own soul and the wide earth would feel too tight for them.
من ألهم الدعاء فقد أريد به الإجابة. | Whoever is inspired to ask is meant to be answered.
اليوم عمل ولا حساب، وغدًا حساب ولا عمل. | Today is work without reckoning, and tomorrow is reckoning without work.
المؤمن قوته من قلبه، وكلما قوي قلبه قوي بدنه. | The believer’s strength is from the heart: the stronger the heart, the stronger the body.
رحيم يحب الرحماء، كريم يحب الكرماء، عليم يحب العلماء. | He is merciful and loves the merciful, generous and loves the generous, knowing and loves those who know.
الذنب يحجب الواصل، ويقطع السائر، وينكس الطالب. | Sin veils the one who has arrived, cuts off the traveller and turns back the seeker.
هل النعيم إلا نعيم القلب؟ وهل العذاب إلا عذاب القلب؟ | Is there any bliss but the bliss of the heart? Is there any torment but the torment of the heart?
الطاعة والبر تكبر النفس وتعزها وتعليها. | Obedience and goodness enlarge the soul, honour it and raise it.
سعة الرزق والعمر بالبركة فيه. | Ample provision and a long life come from the blessing in them.
قد تكون الخطيئة في حقه رحمة، فإنها نفت عنه داء العجب. | A mistake may be a mercy for someone, for it rid them of the disease of self-admiration.
الطاعة تنور القلب وتجلوه وتصقله وتقويه وتثبته. | Obedience lights the heart, clears it, polishes it, strengthens it and steadies it.
كفى بالمرء جهلًا أن يكون مع عدوه على نفسه. | It is ignorance enough for a person to side with their enemy against their own self.
ليس أحد أنفع للعبد من صحبة الملك له. | No company helps a person more than the company of the angel.`,
  // April
  `الله تعالى إنما جعل الحياة الطيبة لمن آمن بالله وعمل صالحًا. | God gave the good life only to those who believe in Him and do good.
لا مرحبًا بسرور عاد بالضرر. | No welcome to a pleasure that comes back as harm.
الوقت سيف، فإن لم تقطعه قطعك. | Time is a sword: if you do not cut it, it cuts you.
لا يتكلم إلا فيما يرجو فيه الربح والزيادة في دينه. | One should speak only where one hopes for gain and growth in one’s faith.
ما سعد من سعد في الدنيا والآخرة إلا بامتثال أوامره. | No one was ever happy, in this world or the next, except by following His commands.
أسألك كلمة الحق في الرضا والغضب، وأسألك القصد في الفقر والغنى. | I ask You for a true word in calm and in anger, and for moderation in poverty and in wealth.
ليس للعبد أنفع من هذا الطريق، ولا أوصل منه إلى لذته وبهجته وسعادته. | No road is more useful than the road to God, and none leads better to joy, delight and happiness.
هي في القلب بمنزلة الروح في البدن. | In the heart, the testimony of faith is like the soul in the body.
كل حركة في العالم العلوي والسفلي فأصلها المحبة. | Every movement, in the world above and the world below, has love at its root.
هو سبحانه ماض في عبده حكمه، عدل فيه قضاؤه، له الملك وله الحمد. | God’s judgement is carried out in His servant and His decree is just. His is the kingdom and His is the praise.
محبته ومعرفته قرة العيون، ولذة الأرواح، وبهجة القلوب. | Loving and knowing Him is the comfort of eyes, the delight of spirits and the joy of hearts.
لا حب على الحقيقة أنفع منه. | No love is truly more useful than the love of God.
كتب على نفسه الرحمة. | He has made mercy binding upon Himself.
التاريخ تفصيل لجزئيات ما عرفنا الله ورسوله من الأسباب الكلية للخير والشر. | History is the detail of what God and His Messenger taught us about the great causes of good and evil.
إذا رضي الرب تبارك وتعالى فكل خير في رضاه. | When the Lord is pleased, every good lies in His pleasure.
الآخرة مقبلة، ولكل واحدة منهما بنون، فكونوا من أبناء الآخرة. | The hereafter draws near. Each of the two worlds has its children, so be children of the hereafter.
الحياة في الحقيقة حياة القلب، وعمر الإنسان مدة حياته. | Life in truth is the life of the heart, and a person’s age is the time it has lived.
الغيرة تحمي القلب، فتحمي له الجوارح. | A guarding honour protects the heart, and so protects the limbs.
إن كان لعدم قدرته فهو العجز، وإن كان لعدم إرادته فهو الكسل. | If it is from lack of ability, it is incapacity; if it is from lack of will, it is laziness.
مساكين أهل الدنيا، خرجوا منها وما ذاقوا لذيذ العيش فيها. | Poor people of this world! They left it without tasting the sweetest life in it.
ما صغر النفس مثل معصية الله، وما كبرها وشرفها ورفعها مثل طاعة الله. | Nothing belittles the soul like disobeying God, and nothing enlarges, honours and raises it like obeying Him.
حياة الإنسان بحياة قلبه وروحه. | A person lives by the life of their heart and spirit.
أي نعمة وصلت من الله إليه استكثرها على نفسه. | Whatever blessing reaches them from God, they see it as more than they deserve.
أعجب شيء منك زهدك في دار البقاء بعيش سوف تتركه. | The strangest thing about you is giving up the lasting home for a life you will leave.
ما يبلغ الأعداء من جاهل ما يبلغ الجاهل من نفسه. | Enemies never do to a fool what the fool does to himself.
الملك يلقي في القلب الحق، ويلقيه على اللسان. | The angel places truth in the heart and places it on the tongue.
لهم أطيب الحياتين، وهم أحياء في الدارين. | Theirs is the best of both lives, and they are alive in both worlds.
من راعى خطراته ملك زمام نفسه وقهر هواه. | Whoever watches their thoughts holds the reins of their self and defeats their whims.
نفسك إن أشغلتها بالحق وإلا أشغلتك بالباطل. | Keep your self busy with what is right, or it will keep you busy with what is wrong.
إذا أراد أن يتكلم بالكلمة نظر: هل فيها ربح أو فائدة أم لا؟ | Before saying a word, look: is there any gain or use in it, or not?`,
  // May
  `إذا استنار القلب أقبلت وفود الخيرات إليه من كل جانب. | When the heart is lit, good things come to it in crowds from every side.
أطيب العيش واللذة على الإطلاق عيش المشتاقين المستأنسين. | The sweetest life and pleasure of all is that of those who long for God and are at ease with Him.
ليس شيء يحب لنفسه إلا الله وحده. | Nothing is loved purely for itself except God alone.
من عاش على تحقيقها والقيام بها فروحه تتقلب في جنة المأوى. | Whoever lives by it and upholds it, their soul moves about in the Garden of Refuge.
لولا الحب ما دارت الأفلاك، ولا تحركت الكواكب النيرات. | Were it not for love, the spheres would not turn and the bright stars would not move.
لا يخرج في تصرفه في عباده عن العدل والفضل. | In all He does with His servants, He never departs from justice and grace.
ليس الحياة الطيبة إلا بالله. | There is no good life except with God.
المحسن حسن الظن بربه أن يجازيه على إحسانه، ولا يخلف وعده، ويقبل توبته. | Those who do good trust their Lord to reward their good, keep His promise and accept their repentance.
أرسل الله سبحانه رسله وأنزل كتبه ليقوم الناس بالقسط. | God sent His messengers and revealed His books so that people would live by justice.
الله ينجز وعده لا محالة. | God will surely keep His promise.
الأدعية والتعوذات بمنزلة السلاح، والسلاح بضاربه لا بحده فقط. | Prayers are like a weapon, and a weapon depends on the one who wields it, not on its edge alone.
قليل يكفيكم خير من كثير يلهيكم. | A little that suffices you is better than a lot that distracts you.
ليس عمره إلا أوقات حياته بالله، فتلك ساعات عمره. | One’s age is only the time lived with God; those are the hours of one’s life.
الحياء الذي هو مادة الحياة للقلب، وهو أصل كل خير. | Modesty is what gives the heart its life, and it is the root of every good.
ما نزل بلاء إلا بذنب، ولا رفع بلاء إلا بتوبة. | No affliction came down except by a sin, and none was lifted except by repentance.
في الدنيا جنة من لم يدخلها لم يدخل جنة الآخرة. | In this world there is a garden; whoever does not enter it will not enter the garden of the hereafter.
لا سجن أضيق من سجن الهوى، ولا قيد أصعب من قيد الشهوة. | No prison is tighter than the prison of whim, and no chain is harder than the chain of desire.
لا حياة لقلبه إلا بمعرفة فاطره ومحبته وعبادته وحده. | The heart has no life except in knowing its Maker, loving Him and worshipping Him alone.
العبد قد يكون بعد التوبة خيرًا مما كان قبل الخطيئة، وأرفع درجة. | After repentance, a person may be better than before the mistake, and higher in rank.
التقوى فهي وقاية وجنة حصينة. | Mindfulness of God is a protection and a strong shield.
إذا نسي نفسه أهملها وأفسدها وأهلكها. | Whoever forgets their own self neglects it, spoils it and ruins it.
إن معكم من لا يفارقكم، فاستحيوا منهم وأكرموهم. | There are those with you who never leave you, so be modest before them and honour them.
فاز المتقون المحسنون بنعيم الدنيا والآخرة. | The mindful who do good have won the bliss of this world and the next.
من استهان بالخطرات قادته قهرًا إلى الهلكات. | Whoever makes light of passing thoughts is dragged by them to ruin.
وقت الإنسان هو عمره في الحقيقة. | A person’s time is, in truth, their life.
إذا أردت أن تستدل على ما في القلوب فاستدل عليه بحركة اللسان. | If you want to know what is in hearts, look at the movement of the tongue.
الله سبحانه يجزي العبد على عمله بما هو من جنس عمله. | God rewards a person’s deed with something of the same kind.
قد ضمن الله سبحانه لكل من عمل صالحًا أن يحييه حياة طيبة. | God has guaranteed a good life to everyone who does good.
محبة المحبوب توجب محبة ما يحبه. | To love someone is to love what they love.
جنة المعرفة والمحبة والأنس بالله والشوق إلى لقائه. | There is a garden of knowing God, loving Him, being at ease with Him and longing to meet Him.
سبحان من تسبحه السماوات والأرض ومن فيهن. | Glory to Him whom the heavens, the earth and all within them glorify.`,
  // June
  `إن أعطى وأكرم وهدى ووفق فبفضله ورحمته. | If He gives, honours, guides and grants success, it is by His grace and mercy.
المحبة التي هي حياة القلوب وغذاء الأرواح. | The love of God is the life of hearts and the food of spirits.
أحسن الناس ظنًّا بربه أطوعهم له. | Those who think best of their Lord are those who obey Him most.
التوبة تهدم ما قبلها. | Repentance wipes away all that came before it.
أعظم الخلق غرورًا من اغتر بالدنيا وعاجلها فآثرها على الآخرة. | The most deluded of people is the one fooled by this quick world into choosing it over the hereafter.
الفقيه كل الفقيه الذي يرد القدر بالقدر، ويدفع القدر بالقدر. | Truly wise is the one who answers decree with decree, and repels decree with decree.
البر لا يبلى، وأن الإثم لا ينسى. | Goodness does not wear away, and wrongdoing is not forgotten.
البر والتقوى والطاعة تزيد في هذه الأوقات التي هي حقيقة عمره. | Goodness, mindfulness and obedience add to those times that are one’s true life.
من استحى من الله عند معصيته، استحى الله من عقوبته يوم يلقاه. | Whoever is ashamed before God when tempted to sin, God will spare on the day they meet.
إن غير المعصية بالطاعة غير الله عليه العقوبة بالعافية، والذل بالعز. | Whoever changes sin into obedience, God changes their penalty into wellbeing and their humiliation into honour.
إذا لم يكن لك خبرة بقيمة السلعة فاسأل المقومين. | If you do not know what the goods are worth, ask those who can value them.
مثل القلب الطائر، كلما علا بعد عن الآفات. | The heart is like a bird: the higher it rises, the farther it is from harm.
كل شيء يفوت العبد عوض، وإذا فاته الله لم يعوض عنه شيء البتة. | Everything a person misses has a substitute, but if they miss God, nothing at all can replace Him.
كلما قوي جانب الحسنات كان الرد أقوى. | The stronger the side of good deeds, the stronger the defence.
إنما هو صبر ساعة، وقد استرحت راحة الأبد. | It is only an hour of patience, and then you will have rested forever.
كل أحد يتجر في هذه الدنيا لآخرته. | Everyone in this world is trading for their hereafter.
كذلك القلب لا تتم حياته إلا بغذاء من الإيمان والأعمال الصالحة. | So too the heart: its life is complete only with the food of faith and good deeds.
إنه يمر بالقلب أوقات أقول فيها: إن أهل الجنة في مثل هذا إنهم لفي عيش طيب. | There are times when I say: if the people of Paradise feel like this, they have a good life indeed.
هي أضر شيء على الإنسان، وتتولد من العجز والكسل. | Empty wishes are the most harmful thing to a person, and they are born of weakness and laziness.
هو يمر أسرع من مر السحاب. | Time passes faster than the clouds.
القلوب كالقدور تغلي بما فيها، وألسنتها مغارفها. | Hearts are like pots that boil with what is in them, and tongues are their ladles.
من ترك شيئًا عوضه الله خيرًا منه. | Whoever gives something up, God gives them something better.
أي حياة أطيب من حياة اجتمعت همومه كلها وصارت هي واحدة في مرضات الله؟ | What life is sweeter than one where all worries become a single one: to please God?
كلما كان الشيء أحب إلى الرب كان أحب إليه وآثره عنده. | The more the Lord loves a thing, the dearer it is to the one who loves Him.
من كانت هذه الجنة مأواه ههنا كانت جنة الخلد مأواه يوم المعاد. | Whoever has this garden as a refuge here will have the eternal garden as a refuge on the Last Day.
كل متحرك فأصل حركته المحبة والإرادة. | Whatever moves is moved, at root, by love and will.
ليس له دواء أنفع من الإخلاص لله. | It has no cure more useful than sincerity to God.
ليس للقلب لذة ولا نعيم ولا فلاح ولا حياة إلا بها. | Without the love of God the heart has no joy, no bliss, no success and no life.
المؤمن أحسن الظن بربه فأحسن العمل. | The believer thought well of the Lord, and so did good work.
إن حصل للعبد حصل له كل شيء، وإن فاته فاته كل شيء. | Whoever gains this road to God has gained everything, and whoever misses it has missed everything.`,
  // July
  `لو تأمل العبد حق التأمل لكان كل ما يبصره وما لا يبصره دليلًا له على التوحيد. | If one truly reflected, everything seen and unseen would point to the oneness of God.
رب الدارين واحد، وحكمته واحدة، لا يناقض بعضها بعضًا. | The Lord of both worlds is one, and His wisdom is one; no part of it contradicts another.
العلم نور يقذفه الله في القلب، والمعصية تطفئ ذلك النور. | Knowledge is a light that God casts into the heart, and sin puts out that light.
عمر الإنسان مدة حياته، ولا حياة له إلا بإقباله على ربه. | A person’s age is the span of their life, and there is no life except in turning to their Lord.
على قدر محبة العبد لله يحبه الناس، وعلى قدر خوفه من الله يخافه الناس. | People love a person as much as that person loves God, and revere them as much as they revere God.
إذا كنت في نعمة فارعها، فإن الذنوب تزيل النعم. | If you are living in a blessing, take care of it, for sins take blessings away.
يا عجبًا من بضاعة معك، الله مشتريها، وثمنها جنة المأوى. | How wondrous: you hold goods whose buyer is God, and whose price is the Garden of Refuge.
القلب كلما كان أبعد من الله كانت الآفات إليه أسرع. | The farther the heart is from God, the faster harm comes to it.
الرب هو الذي يبارك وحده، والبركة كلها منه. | The Lord alone gives blessing, and all blessing is from Him.
الإيمان قول وعمل، فبحسب قوة الإيمان تكون قوة الدفع. | Faith is word and deed, and the strength of protection matches the strength of faith.
أي فوز أعظم من هذا؟ وأي تجارة أربح منه؟ | What triumph is greater than this? And what trade brings more profit?
أما الرابحون فإنهم باعوا فانيًا بباق، وخسيسًا بنفيس، وحقيرًا بعظيم. | The winners sold the passing for the lasting, the cheap for the precious, and the small for the great.
البدن لا يكون صحيحًا إلا بغذاء يحفظ قوته. | The body stays healthy only with food that preserves its strength.
أي لذة ونعيم في الدنيا أطيب من بر القلب، وسلامة الصدر، ومعرفة الرب تعالى ومحبته؟ | What pleasure in this world is sweeter than a good heart, a clean breast, and knowing and loving the Lord?
إنما شرف النفس وزكاتها وطهارتها وعلوها بأن تنفي عنها كل خطرة لا حقيقة لها. | The honour, purity and height of the soul lie in driving away every thought that has no truth in it.
ما كان من وقته لله وبالله فهو حياته وعمره. | The time spent for God and with God is one’s real life and age.
انظر الرجل حين يتكلم، فإن لسانه يغترف لك به مما في قلبه. | Watch a person when they speak, for the tongue ladles out to you what is in the heart.
من كان يريد العزة فليطلبها بطاعة الله وذكره. | Whoever wants honour, let them seek it by obeying God and remembering Him.
إن سكت سكت بالله، وإن نطق نطق بالله. | In silence they are silent with God, and in speech they speak with God.
الولاية عبارة عن موافقة الولي الحميد في محابه ومساخطه. | Closeness to God means agreeing with Him in what He loves and what He dislikes.
الأبرار في نعيم وإن اشتد بهم العيش وضاقت بهم الدنيا. | The good are in bliss, even if life is hard on them and the world is narrow.
المحبة المحمودة هي المحبة النافعة التي تجلب لصاحبها ما ينفعه في دنياه وآخرته. | The love worth praising is the useful love that brings a person good in this life and the next.
القلب إذا خلص وأخلص عمله لله لم يتمكن منه عشق الصور. | When the heart is pure and its work is sincerely for God, infatuation with appearances cannot take hold of it.
فساد القلب إذا خلا من محبة فاطره وبارئه وإلهه الحق أعظم من فساد البدن إذا خلا منه الروح. | A heart empty of love for its Maker and true God is worse off than a body empty of its soul.
حسن الظن بالله هو حسن العمل نفسه. | To think well of God is itself to do good work.
البعد من الله مراتب، بعضها أشد من بعض. | Distance from God has degrees, some worse than others.
إنما الممدوح اقتران الغيرة بالعذر، فيغار في محل الغيرة، ويعذر في موضع العذر. | What deserves praise is to join honour with pardon: to be protective where it is due, and to excuse where it is due.
من أنفع ما في ذلك تدبر القرآن، فإنه كفيل بذلك على أكمل الوجوه. | Among the most useful things is to reflect on the Quran, for it provides this in the fullest way.
إني أرى الله قد ألقى على قلبك نورًا، فلا تطفئه بظلمة المعصية. | I see that God has cast a light upon your heart, so do not put it out with the darkness of sin.
من عقوبة السيئة السيئة بعدها، وأن من ثواب الحسنة الحسنة بعدها. | Part of a bad deed’s penalty is the bad deed after it, and part of a good deed’s reward is the good deed after it.
من كل شيء إذا ضيعته عوض، وليس في الله إن ضيعت من عوض. | For everything you lose there is a replacement, but if you lose God there is none.`,
  // August
  `وإياك والظلم مهما استطعت، فظلم العباد شديد الوخم. | Beware of injustice as much as you can, for wronging people ends very badly.
الخطرة تنقلب وسوسة، والوسوسة تصير إرادة، والإرادة تقوى فتصير عزيمة. | A passing thought becomes a whisper, the whisper a desire, and the desire grows into resolve.
كلما كان أقرب من الله بعدت عنه الآفات. | The nearer the heart is to God, the farther harm stays from it.
كل شيء لا يكون لله فبركته منزوعة. | Anything that is not for God has its blessing taken away.
كل أحد محتاج إلى معرفة ما ينفعه وما يضره في معاشه ومعاده. | Everyone needs to know what helps and what harms them, in this life and the next.
الإيمان يثبته ويقويه ويصبره، واليقين يقدم به. | Faith steadies the heart, strengthens it and gives it patience; certainty leads it forward.
هذا الزمن القصير الذي هو في الحقيقة كغفوة حلم. | This short time, which is really like the doze of a dream.
كان أولى بك أن تحتمي من المعاصي خشية الباري. | Better for you to have kept away from sins, out of awe of the Creator.
هل عيش في الحقيقة إلا عيش القلب السليم؟ | Is there any real life but the life of a sound heart?
قدم الأهم فالأهم الذي يخشى فوته. | Put first what matters most and may slip away.
ليس له من صلاته إلا ما عقل منها. | A person has nothing of their prayer except what they were mindful of.
الكلام أسيرك، فإذا خرج من فيك صرت أسيره. | Words are your prisoner; once they leave your mouth, you become theirs.
من أطاع الله فقد والاه فيما أطاعه فيه، وله من العز بحسب طاعته. | Whoever obeys God is His friend in that, and their honour is as great as their obedience.
حقيقة التعبد الذل والخضوع للمحبوب. | The essence of worship is humility and surrender to the Beloved.
العاقل لا ينظر إلى لذة المحبوب العاجل فيؤثرها. | The wise do not look at the pleasure at hand and choose it just for that.
طيب الحياة جنة الدنيا. | A good life is the paradise of this world.
النفس قد تهوى ما يضرها ولا ينفعها، وذلك ظلم من الإنسان لنفسه. | The self may desire what harms it and does not help it, and that is wronging oneself.
من أحب شيئًا غير الله عذب به ولا بد. | Whoever loves something in place of God will surely suffer through it.
أعظم لذات الدنيا هي السبب الموصل إلى أعظم لذة في الآخرة. | The greatest pleasure of this world is the one that leads to the greatest joy of the hereafter.
كلما حسن ظنه حسن عمله. | The better one thinks of God, the better one’s work.
إذا حصل للقلب من ذلك أيسر نصيب لم يرض بالدنيا وما فيها عوضًا منه. | If the heart gains even the smallest share of God’s pleasure, it would not trade it for the world and all that is in it.
من وافق الله في صفة من صفاته قادته تلك الصفة إليه بزمامه، وأدخلته على ربه. | Whoever reflects one of God’s qualities, that quality leads them to Him and brings them before their Lord.
الدنيا كلها من أولها إلى آخرها كنفس واحد من أنفاس الآخرة. | This whole world, from first to last, is like a single breath of the hereafter.
شكوت إلى وكيع سوء حفظي، فأرشدني إلى ترك المعاصي. | I complained to Waki of my poor memory, and he guided me to give up sins.
العبد إذا عمل حسنة قالت أخرى إلى جنبها: اعملني أيضًا. | When a person does a good deed, another beside it says: do me too.
الله سبحانه يعوض عن كل شيء ما سواه، ولا يعوض منه شيء. | God makes up for the loss of everything besides Him, and nothing makes up for Him.
الطاعة حصن الله الأعظم الذي من دخله كان من الآمنين. | Obedience is God’s greatest fortress: whoever enters it is safe.
البر والإحسان إلى خلقه من أعظم الأسباب الجالبة لكل خير. | Kindness and doing good to His creation are among the greatest causes of every good.
كلما كانت الشاة أقرب من الراعي كانت أسلم من الذئب. | The closer the sheep is to the shepherd, the safer it is from the wolf.
عبده المؤمن النافع لخلقه مبارك. | His believing servant who benefits His creation is blessed.
أقواهم وأكيسهم من قوي على نفسه وإرادته، فاستعملها فيما ينفعه. | The strongest and wisest is the one who masters their self and will, and uses them for what benefits.`,
  // September
  `لا ينفع الصبر ولا المصابرة ولا المرابطة إلا بالتقوى. | Patience, endurance and standing guard are of no use without mindfulness of God.
رأوا من أعظم الغبن بيع دار البقاء بدار الفناء. | They saw it as the worst of bargains to sell the lasting home for the passing one.
القلوب أربعة: فقلب أجرد فيه سراج يزهر، فذلك قلب المؤمن. | Hearts are four, and one is a clear heart with a shining lamp in it: that is the believer’s heart.
القلب السليم هو الذي سلم من الشرك والغل والحقد والحسد والشح والكبر. | The sound heart is free of idolatry, spite, grudges, envy, greed and arrogance.
من ههنا ارتفع من ارتفع، وأنجح من أنجح، وخاب من خاب. | From this very point some rose, some succeeded and some failed.
ليس له من عمره إلا ما كان فيه بالله وله. | A person has nothing of their life except what was with God and for Him.
الله عند لسان كل قائل. | God is present at the tongue of everyone who speaks.
بين العين والقلب منفذًا أو طريقًا. | Between the eye and the heart there is an opening and a path.
الله سبحانه يحب التوابين، ويحب الصابرين، ويحب المحسنين، ويحب المتقين. | God loves those who repent, those who are patient, those who do good and those who are mindful of Him.
عقلاء الدنيا يتحملون المشاق المكروهة لما يعقبهم من اللذة بعدها. | Sensible people bear hardships they dislike for the pleasure that follows.
أي نعيم أطيب من شرح الصدر؟ وأي عذاب أضيق من ضيق الصدر؟ | What bliss is sweeter than an open heart? And what torment is tighter than a tight chest?
الحي العاقل لا يختار محبة ما يضره ويشقيه. | A sensible living being does not choose to love what harms it and makes it miserable.
أشرف ما في الإنسان عقله. | The noblest thing in a human being is the mind.
المؤمن يثاب على ما يقصد به وجه الله من أكله وشربه ولبسه. | A believer is rewarded even for eating, drinking and dressing, when it is done for God.
حسن الظن ينفع من تاب وندم وأقلع، وبدل السيئة بالحسنة. | Thinking well of God helps those who repent, regret, stop and replace the bad deed with a good one.
ليست سعة الرزق والعمل بكثرته، ولا طول العمر بكثرة الشهور والأعوام. | Ample provision and work are not a matter of quantity, nor is a long life a matter of many months and years.
غاية الحب مع غاية الذل، هذا تمام العبودية. | The utmost love with the utmost humility: this is complete servitude to God.
حسن الظن إن حمل على العمل وحث عليه وساعده وساق إليه فهو صحيح. | Good expectation is sound if it carries you to action, urges it, helps it and drives you to it.
كما أن تقوى الله مجلبة للرزق، فترك التقوى مجلبة للفقر. | Just as mindfulness of God brings provision, abandoning it brings poverty.
الذنب كلما صغر في عين العبد عظم عند الله. | The smaller a sin looks in a person’s eye, the greater it is with God.
يغني عن كل شيء، ولا يغني عنه شيء. | With Him you can do without everything, and nothing lets you do without Him.
من أطاع الله انقلبت المخاوف في حقه أمانًا. | For whoever obeys God, fears turn into safety.
لا يمسك الإيمان في القلب إلا الذي يمسك السماوات والأرض أن تزولا. | None holds faith firm in the heart but the One who holds the heavens and the earth in place.
أكرم الخلق عند الله أتقاهم، وأقربهم منه منزلة أطوعهم له. | The most honoured with God are the most mindful of Him, and the nearest to Him are the most obedient.
ليس له من عمره وماله وقوته وجاهه وعلمه وعمله إلا ما أطاع الله به. | Of their life, wealth, strength, rank, knowledge and work, a person owns only what they used in obeying God.
أعرفهم من كان عارفًا بأسباب السعادة والشقاوة. | The most knowing is the one who knows the causes of happiness and misery.
لا تقوم التقوى إلا على ساق الصبر. | Mindfulness of God stands only on the leg of patience.
كل أحد في هذه الدنيا بائع مشتر متجر. | Everyone in this world is a seller, a buyer and a trader.
القلب الذي رفعه الله وقربه إليه لا يزال جوالًا حول البر والخير ومعالي الأمور. | The heart that God has raised and drawn near keeps circling around goodness, kindness and noble things.
هذا القلب السليم في جنة معجلة في الدنيا. | The sound heart lives in a garden that comes early, here in this world.`,
  // October
  `إيثار أكبر المصلحتين وأعلاهما، وإن فاتت المصلحة التي هي دونها. | Choosing the greater and higher of two goods, even if the lesser one is lost.
ورود الخاطر لا يضر، وإنما يضر استدعاؤه ومحادثته. | A passing thought does no harm; the harm is in calling it back and talking with it.
أكثر الخلق منحرف في كلامه وسكوته. | Most people go wrong in both their speech and their silence.
النفس لا تترك محبوبًا إلا لمحبوب أعلى منه. | The soul gives up something it loves only for something it loves more.
أصل الخير من كمال الإدراك، وقوة النفس وشرفها وشجاعتها. | Goodness grows from full understanding and from a strong, noble and brave soul.
داعي العقل والإيمان ينادي كل وقت: حي على الفلاح. | The voice of reason and faith calls at every moment: come to success.
المؤمن المخلص لله من أطيب الناس عيشًا، وأنعمهم بالًا، وأشرحهم صدرًا، وأسرهم قلبًا. | The sincere believer has one of the sweetest lives, the calmest minds, the most open breasts and the happiest hearts.
إن بكى نفعه، وإن حزن نفعه، وإن فرح نفعه. | For one who loves God, weeping helps, sorrow helps and joy helps.
القلب إذا فسد فسدت العين والأذن واللسان. | When the heart is corrupted, the eye, the ear and the tongue are corrupted too.
ما أعان على اللذة المطلوبة لذاتها فهو حق، وما لم يعن عليها فهو باطل. | What helps towards the joy worth seeking for itself is true, and what does not is vain.
العالم يضع الرجاء مواضعه، والجاهل المغتر يضعه في غير مواضعه. | One who knows puts hope where it belongs; one who is ignorant and deluded puts it where it does not.
النزول أمر لازم للإنسان. | Every human being is bound to stumble at times.
الدعاء من أقوى الأسباب. | Supplication is among the strongest of means.
من كان رجاؤه جاذبًا له على الطاعة، زاجرًا له عن المعصية، فهو رجاء صحيح. | Hope that draws a person to obedience and holds them back from sin is true hope.
ما استجلب رزق الله بمثل ترك المعاصي. | Nothing draws God’s provision like giving up sins.
إن المؤمن يرى ذنوبه كأنها في أصل جبل يخاف أن يقع عليه. | The believer sees their sins as if sitting beneath a mountain, fearing it may fall.
كيف يستغني العبد عن طاعة من هذا شأنه طرفة عين؟ | How can a servant do without obeying One like this, even for the blink of an eye?
من خاف الله آمنه من كل شيء، ومن لم يخف الله أخافه من كل شيء. | Whoever fears God, He makes safe from everything; whoever does not, He makes afraid of everything.
ما عرضت قولي على عملي إلا خشيت أن أكون مكذبًا. | I never compared my words with my deeds without fearing that I was untrue.
على قدر طاعة العبد تكون له منزلة عنده. | A servant’s standing with God is as great as their obedience.
من الناس من يعيش في هذه الدار مائة سنة أو نحوها، ويكون عمره لا يبلغ عشرين سنة. | Some people live in this world a hundred years or so, yet their real life does not reach twenty.
العبد إنما يحارب ويصاول ويقدم بقلبه، والجوارح تبع للقلب. | A person fights, struggles and advances with the heart; the limbs only follow it.
لا يتم الصبر إلا بمصابرة العدو. | Patience is complete only by outlasting the enemy.
فاتجروا تجارة الأكياس، ولم يغتروا بتجارة السفهاء من الناس. | They traded as the wise trade, and were not fooled by the trade of the foolish.
إن هذه القلوب جوالة، فمنها ما يجول حول العرش. | These hearts roam, and some of them roam around the Throne.
الدنيا مزرعة الآخرة وعنوانها وأنموذجها. | This world is the field of the hereafter, its heading and its sample.
أعلى الفكر وأجلها وأنفعها ما كان لله والدار الآخرة. | The highest, noblest and most useful thoughts are those for God and the hereafter.
الخاطر كالمار على الطريق، فإن لم تستدعه وتتركه مر وانصرف عنك. | A thought is like a passer-by: if you do not call it and let it be, it goes on and leaves you.
كفوا ألسنتهم عن الباطل، وأطلقوها فيما يعود عليهم نفعه في الآخرة. | They held their tongues from falsehood and freed them for what helps them in the hereafter.
يمشي في نوره، ويمشي الناس في نوره. | They walk in their own light, and people walk in it too.
الحب والإرادة أصل كل فعل ومبدؤه. | Love and will are the root and the start of every act.`,
  // November
  `عند الصباح يحمد القوم السرى، وفي الممات يحمد العبد التقى. | In the morning, travellers are glad they walked by night; at death, one is glad to have been mindful.
هذه جنة عاجلة قبل الجنة الآجلة. | This is an early paradise, before the Paradise to come.
هو يتقلب في منازل المحبة وأحكامها في مزيد وربح وقوة. | Such a person moves through the stations of love, always growing, gaining and becoming stronger.
الرغبات تستر العيوب، فإن الراغب في شيء لا يرى عيوبه. | Desires hide faults, for whoever wants a thing does not see what is wrong with it.
هذه المحبة هي التي تلطف وتخفف أثقال التكاليف. | This love is what softens duties and lightens their weight.
إنه يغفر ذنب كل تائب، أي ذنب كان. | He forgives the sin of everyone who repents, whatever the sin was.
ليس من صعد مائة درجة ونزل درجة واحدة كمن كان بالعكس. | One who climbs a hundred steps and slips one is not like one who does the opposite.
لذات الدنيا متاع وسبيل إلى لذات الآخرة. | The pleasures of this world are provisions and a path to the joys of the hereafter.
من كانت بطالته رجاء، ورجاؤه بطالة وتفريطًا، فهو المغرور. | Whoever makes idleness their hope, and hope their idleness and neglect, is deluded.
إذا كنت قد أوحشتك الذنوب، فدعها إذا شئت واستأنس. | If sins have left you lonely, leave them when you will, and find comfort.
العز كل العز في طاعة الله تعالى. | Honour, all of honour, is in obeying God.
الإحسان إذا باشر القلب منعه عن المعاصي. | When excellence in worship touches the heart, it keeps it from sins.
أطيب العيش عيش المستأنسين. | The sweetest life is the life of those at ease with God.
الله سبحانه وصف أهل السعادة بالإحسان مع الخوف. | God described the people of happiness as doing good while still fearing Him.
من أعظم نعم الله على العبد أن يرفع له بين العالمين ذكره. | One of God’s greatest blessings on a person is to raise their good name among people.
كلما عمل طاعة ارتفع بها درجة، ولا يزال في ارتفاع حتى يكون من الأعلين. | With each act of obedience a person rises a step, and keeps rising until they are among the highest.
القلب يصدأ بالذنوب. | The heart rusts with sins.
أمده مع ذلك بالعقل وزيرًا له ومدبرًا، وبالمعرفة مشيرة عليه ناصحة له. | God gave the heart reason as its minister and planner, and knowledge as its adviser and sincere counsellor.
نعم الله ما حفظ موجودها بمثل طاعته، ولا استجلب مفقودها بمثل طاعته. | Nothing keeps the blessings you have, or brings the ones you lack, like obeying God.
منهم من يألف ويؤلف كالحمام. | Some people are like doves: they are friendly and easy to befriend.
منازل الناس فيها من السعادة والشقاوة على حسب منازلهم في هذه الدار. | People’s place there, in happiness or misery, follows their place here.
أنزل القرآن ليعمل به، فاتخذوا تلاوته عملًا. | The Quran was sent down to be acted on, but people made its recitation the act.
النصر مع الصبر. | Victory comes with patience.
لا ينقل قدمه إلا فيما يرجو ثوابه عند الله تعالى. | Such a person takes a step only where they hope for God’s reward.
المحبة الصادقة تقتضي توحيد المحبوب. | True love calls for having only one beloved.
هاتان القوتان في القلب أصل سعادته وشقاوته. | Love and dislike, these two powers in the heart, are the root of its happiness and misery.
يا نفس اصبري، فما هي إلا ساعة ثم تنقضي، ويذهب هذا كله ويزول. | Be patient, my soul. It is only an hour, then it ends, and all this passes and is gone.
لا شيء على الإطلاق أنفع للعبد من إقباله على الله، واشتغاله بذكره، وتنعمه بحبه. | Nothing at all is more useful to a person than turning to God, being busy with His remembrance and delighting in His love.
كل ما تولد من الطاعة فهو زيادة لصاحبه وقرب. | All that is born of obedience brings a person increase and nearness.
كل ما كانت المحبة أقوى كانت لذة المحب أكمل. | The stronger the love, the more complete the joy of the one who loves.`,
  // December
  `تسخي البخيل، وتشجع الجبان، وتصفي الذهن، وتروض النفس. | Love of God makes the miser generous and the coward brave, clears the mind and trains the self.
كلما قويت أسباب التكفير كان أقوى وأتم وأشمل. | The stronger the causes of forgiveness, the stronger, fuller and wider it is.
إذا تقيد القلب طرقته الآفات من كل جانب بحسب قيوده. | When the heart is in chains, troubles reach it from every side, as many as its chains.
لا يجتمع في القلب هذا وهذا إلا ويقهر أحدهما صاحبه. | Two loves never meet in one heart without one overcoming the other.
الرجاء وحسن الظن إنما يكون مع الإتيان بالأسباب. | Hope and good expectation come only together with taking the means.
ليس على القلب أمر من وحشة الذنب على الذنب. | Nothing is more bitter to the heart than the loneliness of sin upon sin.
اللهم أعزني بطاعتك، ولا تذلني بمعصيتك. | O God, honour me through obeying You, and do not humble me through disobeying You.
لذة إنما هي سحابة صيف أو خيال طيف. | A pleasure that is only a summer cloud, or a passing vision.
الطاعة توجب القرب من الرب سبحانه، وكلما اشتد القرب قوي الأنس. | Obedience brings nearness to the Lord, and the closer one is, the stronger the comfort.
لو لم ترد نيل ما أرجوه وأطلبه، من جود كفيك ما علمتني الطلبا. | Had You not meant me to receive what I hope and ask of Your generosity, You would not have taught me to ask.
لا مانع لما أعطى الله، ولا معطي لما منع. | None can withhold what God gives, and none can give what He withholds.
قد يعود أعلى همة مما كان. | One may come back with higher resolve than before.
المحسنون على درب المخاوف قد ساروا، وذلك درب لست تسلكه. | Those who do good have walked the road of fear, and that is a road you do not take.
من لم يملك نفسه عند الغضب، فإنه بالحري لا يملكها عند الشهوة. | Whoever cannot master themselves in anger will hardly do so in desire.
ما عند الله لا ينال إلا بطاعته. | What is with God is reached only by obeying Him.
كم من مفتون بثناء الناس عليه، ومغرور بستر الله عليه. | How many are charmed by people’s praise, and fooled because God has covered their faults.
العزة كمال القدرة، والحكمة كمال العلم. | Might is the perfection of power, and wisdom is the perfection of knowledge.
الفكرة في عيوب النفس وآفاتها، وفي عيوب العمل، وهذه الفكرة عظيمة النفع. | To think about the faults of the self and the flaws in one’s work is of great benefit.
من صبر وصابر ورابط واتقى الله فله العافية في الدنيا والآخرة. | Whoever is patient, endures, stands firm and fears God will be well in this world and the next.
يمكنه أن يستخرج من كل مباح يخطو إليه قربة يتقرب بها وينويها لله. | Out of every ordinary step one can draw an act of devotion, by intending it for God.
الإنسان عبد محبوبه كائنًا ما كان. | A person is the servant of what they love, whatever it may be.
خاصة العقل النظر في العواقب. | The special gift of reason is to look at where things lead.
أصل الأعمال الدينية حب الله ورسوله. | The root of all deeds of faith is love of God and His Messenger.
كل ما كان وجود الشيء أنفع للعبد وهو إليه أحوج كان تألمه بفقده أشد. | The more useful a thing is to you, and the more you need it, the more its loss hurts.
سيعلم يوم العرض أي بضاعة أضاع، وعند الوزن ما كان حصلا. | On the Day of Judgement one will know what goods one lost, and at the scales what one had gained.
أما الدنيا فمنقطعة، ولذاتها لا تصفو أبدًا ولا تدوم. | This world comes to an end, and its pleasures are never pure and never last.
هذه المحبة هي التي تنور الوجه، وتشرح الصدر، وتحيي القلب. | This love is what lights the face, opens the breast and brings the heart to life.
إن الذنوب والمعاصي تضر، ولا شك أن ضررها في القلوب كضرر السموم في الأبدان. | Sins do harm, and their harm to hearts is surely like the harm of poison to bodies.
لا يبلغ أحد أن يمدحه كما ينبغي له، بل هو كما مدح نفسه. | No one can praise Him as He deserves; He is as He has praised Himself.
من انفرطت عليه مصالح دينه وضاعت عليه، فمصالح دنياه أضيع وأضيع. | Whoever lets the good of their faith slip away will lose the good of this world all the more.
متى استيقظ من غفلته عاد إلى درجته، أو إلى أرفع منها بحسب يقظته. | On waking from heedlessness, one returns to one’s rank, or to a higher one, according to how awake one is.`,
].map((month) => month.split('\n').map((line) => { const [ar, en] = line.split(' | '); return { ar, en } }))

export const PHRASES = MONTHS

/** The phrase of a day 'YYYY-MM-DD'. */
export const phraseOf = (day, lang) => MONTHS[Number(day.slice(5, 7)) - 1][Number(day.slice(8)) - 1][lang]
