// 추가 콘텐츠. 기록과 도전 코드가 순번을 쓰므로 새 글은 항상 맨 뒤에 붙인다.
// gloss: '단어=뜻; ...'   quiz: 한 줄에 '정답 | 문장 | 해설'   level: 1 쉬움, 2 보통, 3 어려움
[1, 2, 1, 2, 2].forEach((l, i) => READING[i].level = l);
const gl = s => Object.fromEntries(s.split(';').map(x => x.split('=').map(y => y.trim())));
const addR = (level, ko, title, text, gloss, quiz) => READING.push({ level, ko, title, text, gloss: gl(gloss), quiz: quiz.trim().split('\n').map(l => { const [a, q, why] = l.split('|').map(x => x.trim()); return [q, a, why]; }) });
const addW = (ko, title, text, gloss) => WRITING.push({ ko, title, text, gloss: gl(gloss) });

addR(1, '초콜릿의 역사', 'From bitter drink to sweet bar', "For most of its history, chocolate was something people drank. The Aztecs prepared it as a bitter drink, often flavoured with spices, and they valued cacao beans so highly that they used them as money. After the beans reached Europe in the sixteenth century, people began to add sugar, and chocolate became a luxury for the rich. The solid bar is a much more recent invention. A British company produced one in 1847 by mixing cocoa powder with sugar and melted cocoa butter. As factories improved, prices fell, and an expensive treat gradually became an everyday snack.",
  'bitter=쓴; flavoured=맛을 낸; valued=귀하게 여겼다; luxury=사치품; solid=고체의; invention=발명품; melted=녹인; treat=특별한 간식; gradually=점차',
  `T | Cacao beans were once used to pay for things. | they used them as money와 같은 뜻입니다.
F | The Aztecs usually ate chocolate in solid form. | 아즈텍인은 쓴 음료로 마셨습니다.
N | The first chocolate bar was popular with children. | 누가 좋아했는지는 나오지 않습니다.`);
addR(1, '반쪽만 자는 돌고래', 'How dolphins sleep', "Dolphins face an unusual problem when they need to rest. Unlike humans, they must decide to take each breath, so falling into a deep sleep underwater could be dangerous. Their solution is remarkable. Only one half of the brain sleeps at a time, while the other half stays awake to control breathing and watch for danger. During this period, the eye connected to the sleeping half is usually closed and the other remains open. After a while, the two sides swap roles. In this way, a dolphin can swim slowly, rise to the surface for air and still get the rest it requires.",
  'unusual=특이한; breath=숨; underwater=물속에서; solution=해결책; remarkable=놀라운; awake=깨어 있는; remains=~인 채로 있다; swap=맞바꾸다; surface=수면, 표면; requires=필요로 하다',
  `T | A dolphin can rest while it is moving. | swim slowly ... and still get the rest와 같은 뜻입니다.
F | Dolphins breathe automatically, just as humans do. | Unlike humans, 숨을 쉴지 스스로 결정해야 합니다.
N | Young dolphins sleep longer than adults. | 나이에 따른 차이는 나오지 않습니다.`);
addR(1, '커피가 잠을 깨우는 이유', 'Why coffee keeps you awake', "Millions of people start the day with coffee, but few know how it works. While we are awake, a chemical called adenosine slowly builds up in the brain and makes us feel tired. Caffeine has a similar shape, so it can block the places where adenosine normally acts. The tiredness does not disappear; the brain simply stops noticing it for a while. Caffeine also leaves the body slowly. In many adults, about half of it is still present five hours later. For this reason, experts often advise people who sleep badly to avoid coffee in the afternoon and evening.",
  'chemical=화학 물질; similar=비슷한; block=막다; normally=보통; disappear=사라지다; noticing=알아차리는 것; present=남아 있는, 존재하는; experts=전문가; advise=조언하다; avoid=피하다',
  `F | Caffeine removes adenosine from the brain. | 없애는 것이 아니라 작용하는 자리를 막습니다.
T | Caffeine can remain in the body for several hours. | 다섯 시간 뒤에도 절반 정도가 남아 있습니다.
N | Tea contains less caffeine than coffee. | 차는 언급되지 않습니다.`);
addR(1, '어른의 언어 학습', 'Learning a language as an adult', "Many adults believe they are too old to learn a new language. The truth is more encouraging. In the early stages, adults often make faster progress than young children, because they already understand how grammar works and can study with a clear purpose. Children, however, tend to do better in the long term, particularly when it comes to pronunciation. One reason is that they usually spend far more hours surrounded by the language. Adults can copy this advantage by listening and speaking regularly, instead of relying only on textbooks. Confidence matters too, since learners who fear mistakes often avoid practice.",
  'encouraging=희망적인; stages=단계; progress=진전; purpose=목적; tend=경향이 있다; particularly=특히; pronunciation=발음; surrounded=둘러싸인; advantage=이점; relying=의존하는 것; confidence=자신감',
  `T | At first, adults may learn a language more quickly than children. | In the early stages ... faster progress와 같은 뜻입니다.
F | Children are generally weaker than adults at pronunciation in the long term. | 장기적으로 발음은 아이들이 더 낫습니다.
N | Adults who live abroad learn faster than those who take classes. | 해외 거주와 수업을 비교하지 않습니다.`);
addR(1, '건물 안의 농장', 'Farms without fields', "In some cities, lettuce now grows indoors on shelves that reach the ceiling. These vertical farms use electric lights instead of sunshine, and the roots are often fed with water that contains nutrients rather than soil. The method has clear benefits. Crops can be harvested all year round, they need far less water than plants in open fields, and they travel only a short distance to the shops. There is also a serious drawback. Lighting and cooling the building consume a great deal of electricity. As a result, most vertical farms grow small, expensive salad leaves rather than basic foods such as wheat.",
  'indoors=실내에서; shelves=선반; ceiling=천장; vertical=수직의; nutrients=영양분; soil=흙; benefits=이점; harvested=수확된; drawback=단점; consume=소비하다; wheat=밀',
  `T | Vertical farms can produce crops in every season. | harvested all year round와 같은 뜻입니다.
F | Wheat is the most common crop in vertical farms. | 대부분 샐러드용 잎채소를 기릅니다.
N | Vegetables from vertical farms taste better. | 맛은 언급되지 않습니다.`);
addR(1, '실패에서 나온 메모지', 'The glue that did not stick', "In 1968, a scientist named Spencer Silver was trying to create a very strong glue for the American company 3M. Instead, he produced a weak one that stuck lightly to surfaces and could be removed without leaving a mark. For years, nobody could think of a use for it. Then a colleague, Art Fry, became annoyed when paper bookmarks kept falling out of his song book. He realised that the weak glue could hold them in place without damaging the pages. The idea developed into small coloured notes, which went on sale across the United States in 1980 and soon appeared in offices everywhere.",
  'glue=접착제; removed=제거된; mark=자국; colleague=동료; annoyed=짜증이 난; bookmarks=책갈피; realised=깨달았다; damaging=손상시키는 것; developed=발전했다; appeared=나타났다',
  `F | Silver was asked to invent a weak glue. | 아주 강한 접착제를 만들려던 중이었습니다.
T | The glue could be taken off without leaving a trace. | removed without leaving a mark와 같은 뜻입니다.
N | Silver became a rich man because of the invention. | 그가 번 돈은 언급되지 않습니다.`);
addR(1, '도서관은 왜 살아남았나', 'Why libraries survive', "When the internet became common, many people predicted the end of the public library. In numerous towns, the opposite has happened. Libraries have changed their purpose, and lending books is now only one of their services. Visitors can use computers, attend language classes, borrow tools or simply find a quiet place to study. For elderly people who live alone, a library may offer valuable social contact. Parents bring small children to free story sessions. Supporters argue that few other buildings welcome everyone without asking them to spend money. Nevertheless, some local councils still regard libraries as an easy place to cut costs.",
  'predicted=예측했다; numerous=수많은; opposite=반대; lending=빌려주는 것; attend=참석하다; borrow=빌리다; elderly=나이 든; valuable=소중한; supporters=지지자; nevertheless=그럼에도 불구하고; councils=지방 의회; costs=비용',
  `T | Some libraries lend items other than books. | borrow tools가 근거입니다.
F | All local councils protect library budgets. | 일부 의회는 비용을 줄이기 쉬운 곳으로 봅니다.
N | More men than women visit public libraries. | 성별 비교는 없습니다.`);
addR(2, '산호초의 위기', 'Cities under the sea', "Coral reefs cover less than one per cent of the ocean floor, yet they support roughly a quarter of all marine species. Although they resemble rocks or plants, corals are animals that live in partnership with microscopic algae. The algae supply most of their food and give them their brilliant colours. When the water becomes too warm, this relationship collapses, and the corals expel the algae and turn white. This process, known as bleaching, does not kill a reef immediately. If temperatures return to normal quickly, recovery is possible. Repeated heatwaves, however, leave corals with insufficient time to regain their strength.",
  'marine=해양의; species=종; resemble=닮다; partnership=협력 관계; microscopic=아주 작은, 미세한; supply=공급하다; collapses=무너지다; expel=내쫓다; immediately=즉시; recovery=회복; insufficient=불충분한; regain=되찾다',
  `F | Corals are a type of plant. | 식물을 닮았지만 동물입니다.
T | A bleached reef may survive if the water cools soon. | recovery is possible과 같은 뜻입니다.
N | Tourists are the main cause of damage to reefs. | 관광객은 언급되지 않습니다.`);
addR(2, '가짜 약의 힘', 'The power of expectation', "Patients sometimes feel better after taking a pill that contains no active ingredient. This phenomenon, called the placebo effect, demonstrates that expectations can influence how we experience illness. The effect is most evident in conditions that patients assess themselves, such as pain or nausea. There is little evidence, by contrast, that it can shrink a tumour or cure an infection. Researchers must take the effect into account when they test new medicines. Typically, one group receives the genuine drug while another receives an identical dummy pill, and neither the patients nor the doctors know which is which until the trial is over.",
  'ingredient=성분; demonstrates=보여주다, 입증하다; expectations=기대; influence=영향을 주다; evident=분명한; assess=평가하다; nausea=메스꺼움; evidence=증거; tumour=종양; infection=감염; genuine=진짜의; identical=똑같은; trial=임상 시험',
  `T | The placebo effect is clearest when patients judge their own symptoms. | conditions that patients assess themselves와 같은 뜻입니다.
F | Doctors in a trial know who is taking the real drug. | 시험이 끝날 때까지 의사도 모릅니다.
N | Expensive placebos work better than cheap ones. | 가격 비교는 없습니다.`);
addR(2, '이스터섬의 거석상', 'How the statues walked', "Easter Island, one of the most remote inhabited places on Earth, is famous for almost a thousand giant stone statues. Most were carved from soft volcanic rock in a single quarry and then transported to sites around the coast. How this was achieved without wheels or large animals has puzzled visitors for centuries. Some researchers proposed that the statues were laid flat and dragged on wooden sledges. Others took seriously a local tradition that the statues had walked. In an experiment published in 2012, a team used ropes to rock an upright copy from side to side, and it moved forward with surprising ease.",
  'remote=외딴; inhabited=사람이 사는; statues=조각상; carved=조각된; volcanic=화산의; quarry=채석장; transported=운반된; achieved=이루어진; puzzled=어리둥절하게 했다; proposed=제안했다; dragged=끌린; tradition=전승, 전통; upright=똑바로 선',
  `F | The statues were carved in many different parts of the island. | 대부분 a single quarry, 한 채석장에서 만들었습니다.
T | In the 2012 experiment, the copy was moved in a standing position. | upright copy와 같은 뜻입니다.
N | The statues were painted in bright colours. | 색에 대한 언급은 없습니다.`);
addR(2, '바다 위의 시계', 'The clock that saved ships', "In the early eighteenth century, sailors could measure how far north or south they were, but not how far east or west. Ships were lost as a consequence, and in 1714 the British government offered a large reward for a practical solution. Many scholars expected the answer to come from astronomy. John Harrison, a carpenter who had taught himself to make clocks, believed it lay in accurate timekeeping. If a navigator knew the exact time at home, he could calculate his position by comparing it with local time. After decades of work, Harrison built a watch that lost only seconds on a voyage to Jamaica.",
  'measure=측정하다; consequence=결과; reward=보상금; practical=실용적인; scholars=학자; astronomy=천문학; carpenter=목수; accurate=정확한; navigator=항해사; calculate=계산하다; decades=수십 년; voyage=항해',
  `T | Harrison had no formal training as a clockmaker. | had taught himself, 독학했습니다.
F | Before 1714, sailors were unable to measure how far north they were. | 남북은 잴 수 있었고 동서를 알 수 없었습니다.
N | Harrison travelled to Jamaica with his watch. | 그가 직접 갔는지는 나오지 않습니다.`);
addR(2, '극제비갈매기의 여행', 'The longest journey', "The Arctic tern weighs little more than a small apple, yet it undertakes the longest migration of any animal. Each year it flies from its breeding grounds in the far north to the seas around Antarctica, and back again. By fitting birds with tiny tracking devices, scientists discovered that some travel more than seventy thousand kilometres annually. The route is rarely direct. Terns follow winding paths that take advantage of prevailing winds, which reduces the energy they must expend. Their reward is almost constant summer. By moving between the two polar regions, they probably experience more daylight than any other creature.",
  'undertakes=해내다, 착수하다; migration=이동, 이주; breeding=번식; tracking=추적; annually=매년; rarely=드물게; winding=구불구불한; prevailing=우세한; expend=소비하다; constant=끊임없는; polar=극지의; creature=생물',
  `F | Arctic terns always fly by the shortest possible route. | 바람을 이용해 구불구불한 길로 갑니다.
T | Electronic devices helped scientists to measure the journey. | tiny tracking devices가 근거입니다.
N | The number of Arctic terns is falling. | 개체 수는 언급되지 않습니다.`);
addR(2, '여름이 사라진 해', 'The year without a summer', "In April 1815, Mount Tambora in Indonesia erupted with extraordinary violence. The immediate destruction was terrible, but the consequences were felt far beyond the region. Gas and fine particles rose high into the atmosphere, where they spread around the globe and reflected sunlight back into space. The following year, parts of Europe and North America experienced frost in the middle of summer. Harvests failed, food prices soared, and many families were forced to leave their homes. The gloomy weather even left its mark on literature. Trapped indoors beside Lake Geneva, the young Mary Shelley began to write her novel Frankenstein.",
  'erupted=폭발했다; extraordinary=엄청난; destruction=파괴; particles=입자; atmosphere=대기; reflected=반사했다; frost=서리; harvests=수확; soared=치솟았다; forced=~할 수밖에 없게 된; gloomy=음울한; literature=문학',
  `T | The eruption affected the weather in other continents. | 유럽과 북아메리카에 여름 서리가 내렸습니다.
F | The price of food fell in the year after the eruption. | food prices soared, 치솟았습니다.
N | Mary Shelley had visited Indonesia. | 그런 내용은 없습니다.`);
addR(2, '얼음으로 덮인 사막', 'A desert made of ice', "Most people picture a desert as a hot, sandy place, but the term actually refers to a region with very little rain or snow. By this definition, Antarctica is the largest desert on Earth. Its interior receives so little snow each year that it is drier than many parts of the Sahara's edges. The snow that does fall rarely melts, so it has accumulated over millions of years into a sheet that is several kilometres thick in places. This ice contains most of the fresh water on the planet. If it melted entirely, sea levels would rise dramatically and flood coastal cities worldwide.",
  'refers=가리키다; region=지역; definition=정의; interior=내륙, 내부; edges=가장자리; rarely=드물게; accumulated=쌓였다; contains=포함하다; entirely=완전히; dramatically=극적으로; flood=침수시키다; coastal=해안의',
  `F | A place must be hot in order to be called a desert. | 사막의 기준은 온도가 아니라 강수량입니다.
T | Antarctica holds the majority of the world's fresh water. | contains most of the fresh water와 같은 뜻입니다.
N | Scientists live in Antarctica throughout the year. | 과학자에 대한 언급은 없습니다.`);
addR(2, '곰팡이가 준 선물', 'A lucky accident', "In 1928, the Scottish scientist Alexander Fleming returned from holiday to an untidy laboratory in London. He noticed that mould had contaminated one of his dishes, and that the bacteria around it had died. Fleming named the substance responsible penicillin, but he found it extremely difficult to purify and eventually turned to other work. More than a decade later, a team in Oxford led by Howard Florey and Ernst Chain developed a method of producing it. Their achievement transformed medicine, since minor infections were no longer likely to be fatal. The three men shared a Nobel Prize in 1945.",
  'untidy=어질러진; laboratory=실험실; mould=곰팡이; contaminated=오염시켰다; substance=물질; responsible=원인이 되는; purify=정제하다; eventually=결국; achievement=업적; transformed=변화시켰다; minor=가벼운; fatal=치명적인',
  `T | Fleming had trouble producing pure penicillin. | extremely difficult to purify와 같은 뜻입니다.
F | Fleming received the Nobel Prize alone. | 세 사람이 함께 받았습니다.
N | Florey and Chain had been students of Fleming. | 그런 관계는 나오지 않습니다.`);
addR(3, '선택이 너무 많을 때', 'The cost of choice', "Economists have traditionally assumed that a wider range of options can only benefit consumers. A well-known experiment challenged this assumption. Researchers set up a tasting table in a supermarket, displaying either twenty-four varieties of jam or merely six. The larger display attracted more visitors, yet those who encountered the smaller one were approximately ten times more likely to make a purchase. An abundance of alternatives, it was concluded, can discourage people from deciding at all. Subsequent studies have produced inconsistent results, which suggests that the effect depends on circumstances, such as how familiar the products are and how clearly consumers understand their own preferences.",
  'economists=경제학자; assumed=가정했다; consumers=소비자; assumption=가정; varieties=종류; merely=단지; encountered=마주쳤다; purchase=구매; abundance=풍부함; alternatives=대안; subsequent=그 후의; inconsistent=일관되지 않은; circumstances=상황; preferences=선호',
  `F | The smaller display attracted more visitors. | 사람은 큰 진열대에 더 많이 모였습니다.
T | Later research has not always supported the original finding. | inconsistent results와 같은 뜻입니다.
N | The jam used in the experiment was unusually expensive. | 가격은 나오지 않습니다.`);
addR(3, '사라지는 언어들', 'When a language dies', "Of the approximately seven thousand languages spoken today, a substantial proportion are considered endangered. A language seldom disappears because its speakers die; more commonly, parents cease to pass it on, believing that a dominant language will offer their children better prospects. Linguists regard this as an irreversible loss, for each language encodes distinctive knowledge about its environment and history. Decline is not inevitable, however. Hebrew, which for centuries had been confined largely to religion and scholarship, was successfully revived as an everyday language. Such cases demand sustained political support and, above all, a community determined to use the language at home.",
  'substantial=상당한; proportion=비율; endangered=멸종 위기의; seldom=좀처럼 ~않다; cease=그만두다; dominant=지배적인; prospects=전망; irreversible=되돌릴 수 없는; encodes=담고 있다; distinctive=독특한; inevitable=피할 수 없는; confined=국한된; revived=되살아난; sustained=지속적인',
  `F | Most languages disappear because all their speakers die. | 부모가 물려주지 않는 경우가 더 흔합니다.
T | Hebrew was not widely used in daily life for a long time. | 수백 년 동안 종교와 학문에 주로 쓰였습니다.
N | Governments spend too little on teaching endangered languages. | 지출 규모에 대한 평가는 없습니다.`);
addR(3, '로마 콘크리트의 비밀', 'Concrete that heals itself', "Modern concrete may begin to crumble within decades, particularly when it is exposed to seawater. Roman harbours, in contrast, have endured for approximately two thousand years. Analysis has revealed that Roman builders combined lime with volcanic ash, a mixture that reacts with seawater to form exceptionally durable minerals. Researchers have also drawn attention to small white lumps of lime, formerly dismissed as evidence of careless mixing. When a crack forms and water enters, these lumps appear to dissolve and then harden again, thereby sealing the gap. Engineers hope to imitate the technique, since cement production is responsible for a considerable share of global carbon emissions.",
  'crumble=부스러지다; exposed=노출된; harbours=항구; endured=견뎠다; analysis=분석; revealed=밝혀냈다; durable=내구성 있는; minerals=광물; dismissed=무시된; dissolve=녹다; harden=굳다; imitate=모방하다; considerable=상당한; emissions=배출',
  `T | The white lumps were once thought to be a sign of poor work. | evidence of careless mixing과 같은 뜻입니다.
F | Seawater weakened the concrete in Roman harbours. | 바닷물과 반응해 더 튼튼한 광물이 생겼습니다.
N | Roman concrete was cheaper to produce than modern concrete. | 생산 비용은 비교하지 않습니다.`);
addR(3, '기계와 은행원', 'Machines and bank clerks', "When cash machines were introduced, it was widely anticipated that bank clerks would become redundant. In the United States, the outcome was more complicated. Because each branch could operate with fewer staff, branches became cheaper to run, and banks responded by opening more of them. Consequently, the total number of clerks did not decline for several decades, although the nature of the role shifted from counting money towards advising customers. Some economists cite this example to argue that automation transforms employment rather than eliminating it. Others caution that a single case proves little, and that the recent growth of online banking has reduced the need for branches altogether.",
  'anticipated=예상된; redundant=불필요한, 해고된; outcome=결과; complicated=복잡한; branch=지점; consequently=그 결과; decline=감소하다; shifted=바뀌었다; cite=인용하다; automation=자동화; eliminating=없애는 것; caution=경고하다; altogether=완전히',
  `T | Cash machines made it less expensive to operate a branch. | branches became cheaper to run과 같은 뜻입니다.
F | The number of bank clerks fell as soon as cash machines arrived. | 수십 년 동안 줄지 않았습니다.
N | Customers preferred talking to clerks to using machines. | 고객 선호는 나오지 않습니다.`);
addR(3, '멀티태스킹이라는 착각', 'The myth of multitasking', "Those who pride themselves on multitasking are generally mistaken about what they are doing. With the exception of highly practised activities such as walking, the brain rarely performs two demanding tasks simultaneously; instead, it alternates rapidly between them. Every switch incurs a small cost, because attention must be withdrawn from one set of rules and redirected to another. Although each delay may last only a fraction of a second, the cumulative effect can be considerable, and errors become more frequent. Perhaps the most troubling finding is that people who multitask habitually tend to overestimate their own ability, and are therefore unlikely to recognise that their performance has deteriorated.",
  'exception=예외; demanding=힘든, 부담이 큰; simultaneously=동시에; alternates=번갈아 하다; incurs=초래하다; withdrawn=거두어진; fraction=아주 작은 부분; cumulative=누적되는; frequent=잦은; habitually=습관적으로; overestimate=과대평가하다; deteriorated=나빠졌다',
  `F | The brain usually performs two difficult tasks at exactly the same time. | 동시에 하는 것이 아니라 빠르게 번갈아 합니다.
T | Frequent multitaskers often believe they are better at it than they are. | overestimate their own ability와 같은 뜻입니다.
N | Women are better at multitasking than men. | 성별 비교는 없습니다.`);

addW('양쪽 논의하기', 'Task 2: discussing both views', "Some people believe that children should begin school as early as possible, while others maintain that they need more time to play. On the one hand, early education may help children to develop social skills and discipline. On the other hand, critics point out that formal lessons can cause unnecessary stress at a young age. In my view, a balanced approach is preferable, in which learning takes place mainly through play until the age of six.", 'maintain=주장하다; discipline=규율; critics=비판하는 사람들; formal=정식의; unnecessary=불필요한; balanced=균형 잡힌; approach=접근법; preferable=더 바람직한');
addW('장단점 비교', 'Task 2: advantages and disadvantages', "Working from home has become increasingly common in recent years. The most obvious advantage is flexibility, as employees can organise their day around family commitments and avoid a tiring commute. However, this arrangement also has significant disadvantages. Without face-to-face contact, workers may feel isolated, and the boundary between work and private life can become blurred. On balance, I would argue that the advantages outweigh the disadvantages, provided that staff meet in person regularly.", 'increasingly=점점 더; obvious=분명한; flexibility=유연성; commitments=책임, 할 일; commute=통근; arrangement=방식; isolated=고립된; boundary=경계; blurred=흐릿한; outweigh=~보다 크다; provided=~라는 조건이면');
addW('원인 설명', 'Task 2: explaining causes', "In many countries, young people are reading fewer books than previous generations did. There are several reasons for this trend. Firstly, smartphones provide constant entertainment that demands far less concentration. Secondly, students are under considerable pressure to pass examinations, which leaves them with limited free time. Finally, books are relatively expensive in some regions, and local libraries have been closed. Unless these issues are addressed, reading for pleasure may become a minority hobby.", 'previous=이전의; generations=세대; trend=추세; constant=끊임없는; concentration=집중력; pressure=압박; limited=제한된; relatively=비교적; addressed=다루어진, 해결된; minority=소수');
addW('정부의 역할', 'Task 2: the role of government', "There is an ongoing debate about whether governments should tax unhealthy food. Supporters claim that higher prices would encourage consumers to choose healthier alternatives and would raise funds for hospitals. Opponents, however, regard such measures as unfair, since they affect poorer households most severely. Personally, I believe that taxation alone is insufficient. It should be accompanied by clear food labels, cooking lessons in schools and subsidies that make fresh fruit and vegetables more affordable.", 'ongoing=계속되는; debate=논쟁; claim=주장하다; alternatives=대안; funds=자금; opponents=반대자; measures=조치; severely=심하게; taxation=과세; accompanied=동반된; subsidies=보조금; affordable=가격이 적당한');
addW('결론 쓰기', 'Task 2: writing a conclusion', "In conclusion, although tourism can damage historic sites and disturb local residents, it also creates employment and funds conservation. I am therefore convinced that the solution is not to ban visitors but to manage their numbers more carefully. If authorities limited daily entry, promoted less famous destinations and invested the income in maintenance, both communities and travellers would benefit. Ultimately, sustainable tourism depends on cooperation between governments, businesses and tourists themselves.", 'historic=역사적인; disturb=방해하다; conservation=보존; convinced=확신하는; authorities=당국; promoted=홍보했다; destinations=목적지; maintenance=유지 관리; ultimately=궁극적으로; sustainable=지속 가능한; cooperation=협력');
addW('막대 그래프', 'Task 1: describing a bar chart', "The bar chart compares the average number of hours that teenagers in four countries spent on sport each week in 2010 and 2020. Overall, participation declined in every country except Norway. In 2010, Australian teenagers were the most active, at just over eight hours, but this figure had fallen to six hours by 2020. In contrast, the time recorded in Norway increased from five to seven hours, making it the highest of the four at the end of the period.", 'compares=비교하다; average=평균의; participation=참여; declined=감소했다; figure=수치; contrast=대조; recorded=기록된; period=기간');
addW('원 그래프', 'Task 1: describing a pie chart', "The pie chart shows how households in one city used water in 2022. It is clear that personal washing accounted for the largest share, while cooking and drinking represented only a small proportion. Showers and baths made up 35 per cent of the total, followed by toilets at 27 per cent. Laundry was responsible for a further 20 per cent. The remaining water was divided between gardening, at 11 per cent, and kitchen use, at just 7 per cent.", 'households=가구; accounted=차지했다; share=몫; represented=차지했다, 나타냈다; proportion=비율; laundry=빨래; responsible=원인인, 책임이 있는; remaining=나머지의; divided=나뉜');
addW('과정 묘사', 'Task 1: describing a process', "The diagram illustrates how glass bottles are recycled. There are six main stages, beginning with collection and ending with delivery to shops. First, used bottles are left at a collection point and transported to a cleaning plant by lorry. Once they have been washed, they are sorted according to colour and broken into small pieces. The glass is then melted in a furnace and poured into moulds. Finally, the new bottles are filled, labelled and distributed to supermarkets.", 'diagram=도표; illustrates=보여주다; stages=단계; collection=수거; transported=운반된; plant=공장; sorted=분류된; furnace=용광로; poured=부어진; moulds=틀; distributed=유통된');
addW('지도 변화', 'Task 1: describing a map', "The two maps show the changes that took place in a coastal village between 1990 and the present day. Overall, the village has been transformed from a quiet fishing community into a popular tourist resort. The most noticeable change is that the farmland to the north has been replaced by a hotel and a golf course. In addition, the harbour has been enlarged, and a new road now connects the village with the airport. The church is the only building that has remained unchanged.", 'coastal=해안의; transformed=바뀐; resort=휴양지; noticeable=눈에 띄는; farmland=농지; replaced=대체된; harbour=항구; enlarged=확장된; connects=연결하다; remained=남았다');

const addV = (key, name, text) => { VOCAB[key] ||= [name, []]; VOCAB[key][1].push(...text.trim().split('\n').map(l => l.split('|').map(x => x.trim()))); };
addV('env', '환경', `
pollution|오염|a major source of pollution
extinction|멸종|species at risk of extinction
fertile|비옥한|fertile soil for farming
deforestation|삼림 파괴|slow the rate of deforestation
recycle|재활용하다|recycle plastic and paper
scarcity|부족|a severe water scarcity
pesticide|살충제|reduce the use of pesticide
landfill|쓰레기 매립지|send less waste to landfill
glacier|빙하|the melting of the glacier
toxic|유독한|dispose of toxic chemicals
preserve|보존하다|preserve the ancient forest
harmful|해로운|harmful to marine life
climate|기후|adapt to a changing climate
irrigation|관개|modern irrigation systems
threaten|위협하다|threaten the survival of bees
abundant|풍부한|an abundant supply of fish
catastrophe|재앙|prevent an environmental catastrophe
consumption|소비|cut our energy consumption`);
addV('edu', '교육', `
graduate|졸업하다|graduate from a good university
scholarship|장학금|win a full scholarship
qualification|자격|a recognised professional qualification
lecturer|강사|an experienced university lecturer
plagiarism|표절|strict rules against plagiarism
assignment|과제|submit the assignment on time
theoretical|이론적인|a purely theoretical approach
extracurricular|정규 과목 외의|take part in extracurricular activities
concentrate|집중하다|concentrate on your studies
competent|유능한|a highly competent teacher
numeracy|수리 능력|basic numeracy and literacy
enrol|등록하다|enrol on an evening course
postgraduate|대학원의|apply for a postgraduate degree
memorise|암기하다|memorise a list of words
gifted|재능 있는|support for gifted children
peer|또래|learn through peer discussion
supervise|감독하다|supervise a research project
knowledge|지식|broaden your general knowledge`);
addV('tech', '기술', `
privacy|사생활|protect the privacy of users
digital|디지털의|living in the digital age
efficient|효율적인|a more efficient engine
invention|발명|the invention of the telephone
software|소프트웨어|install the latest software
cutting-edge|최첨단의|invest in cutting-edge research
compatible|호환되는|compatible with older models
virtual|가상의|hold a virtual meeting
manufacture|제조하다|manufacture electric vehicles
reliable|믿을 만한|a fast and reliable connection
data|데이터|store large amounts of data
addiction|중독|a growing addiction to smartphones
transform|변화시키다|transform the way we learn
security|보안|improve online security
portable|휴대용의|a light and portable computer
gadget|기기, 도구|buy the newest gadget
breach|위반, 유출|a serious breach of security
pioneer|개척자|a pioneer in computer science`);
addV('health', '건강', `
immune|면역의|strengthen the immune system
chronic|만성의|suffer from chronic pain
prevention|예방|prevention is better than cure
balanced|균형 잡힌|eat a balanced diet
anxiety|불안|cope with exam anxiety
surgery|수술|recover from heart surgery
vaccine|백신|develop an effective vaccine
contagious|전염성의|a highly contagious disease
fatigue|피로|a feeling of constant fatigue
prescribe|처방하다|prescribe a course of medicine
wellbeing|행복, 안녕|physical and mental wellbeing
treatment|치료|respond to the treatment
physician|의사|consult an experienced physician
injury|부상|a serious sports injury
moderate|적당한|take regular moderate exercise
insomnia|불면증|suffer from insomnia for years
allergy|알레르기|a severe food allergy
remedy|치료법|a traditional herbal remedy`);
addV('soc', '사회', `
elderly|나이 든|care for elderly relatives
volunteer|자원봉사자|work as a volunteer abroad
discrimination|차별|fight against racial discrimination
citizen|시민|a responsible citizen of the world
charity|자선 단체|donate money to charity
justice|정의|a fair system of justice
offender|범죄자|help a young offender
punishment|처벌|a harsh form of punishment
minority|소수 집단|protect the rights of a minority
privilege|특권|enjoy a life of privilege
integrate|통합되다|integrate into the local community
household|가구|the average household income
ethical|윤리적인|raise an important ethical question
tolerance|관용|promote tolerance and respect
migration|이주|migration from villages to cities
obligation|의무|a moral obligation to help
democracy|민주주의|live in a modern democracy
generation|세대|the younger generation of voters`);
addV('work', '일과 경제', `
salary|급여|earn a competitive salary
promotion|승진|apply for a promotion at work
colleague|동료|get on well with a colleague
deadline|마감|meet a tight deadline
recruit|채용하다|recruit highly skilled staff
redundancy|정리 해고|face the threat of redundancy
entrepreneur|사업가|a successful young entrepreneur
investment|투자|attract foreign investment
inflation|물가 상승|a sudden rise in inflation
revenue|수입, 매출|increase annual revenue
budget|예산|manage a limited budget
productivity|생산성|boost productivity in the workplace
negotiate|협상하다|negotiate a better contract
flexible|유연한|offer flexible working hours
incentive|동기, 장려책|provide a financial incentive
recession|경기 침체|survive a global recession
profitable|수익성 있는|run a profitable business
occupation|직업|a dangerous and demanding occupation
workforce|노동 인구|a skilled and educated workforce
commute|통근하다|commute to work by train
retirement|은퇴|save money for retirement
consumer|소비자|changes in consumer behaviour
expenditure|지출|public expenditure on health
prosperity|번영|a period of economic prosperity
subsidy|보조금|receive a government subsidy
merchant|상인|a wealthy spice merchant
debt|빚|struggle to repay a debt
ambitious|야심 있는|an ambitious young manager
supervisor|관리자|report directly to your supervisor
corporation|기업|a large multinational corporation`);
addV('city', '도시와 여행', `
destination|목적지|a popular tourist destination
pedestrian|보행자|a safe street for pedestrian use
congestion|혼잡|ease traffic congestion downtown
suburb|교외|live in a quiet suburb
landmark|명소|the most famous landmark in Paris
itinerary|여행 일정|plan a detailed itinerary
residential|주거의|a peaceful residential area
skyscraper|고층 건물|the tallest skyscraper in Asia
amenity|편의 시설|a basic public amenity
metropolitan|대도시의|a large metropolitan area
rural|시골의|leave the rural areas
urban|도시의|the pace of urban life
vehicle|차량|park the vehicle outside
excursion|짧은 여행|go on a day excursion
souvenir|기념품|buy a small souvenir
departure|출발|delay the time of departure
passenger|승객|carry one extra passenger
scenery|풍경|enjoy the beautiful mountain scenery
hospitality|환대|famous for its warm hospitality
spacious|널찍한|a bright and spacious flat
overcrowded|너무 붐비는|an overcrowded railway station
renovate|개조하다|renovate an old building
convenient|편리한|a convenient place to meet
fare|요금|pay the full bus fare
resident|주민|a long-term resident of the town
neighbourhood|동네|a friendly neighbourhood with parks
construction|건설|the construction of a new bridge
authentic|진정한|enjoy an authentic local meal
exotic|이국적인|travel to an exotic island
wander|거닐다|wander through the old streets`);
addV('media', '미디어와 문화', `
broadcast|방송하다|broadcast the news live
journalist|기자|an independent investigative journalist
censorship|검열|strict government censorship
advertisement|광고|a misleading television advertisement
audience|청중|attract a wider audience
celebrity|유명인|the influence of celebrity culture
bias|편견|clear evidence of political bias
headline|표제|a dramatic newspaper headline
tradition|전통|keep an ancient tradition alive
exhibition|전시회|visit a modern art exhibition
sculpture|조각|a bronze sculpture in the park
masterpiece|걸작|widely regarded as a masterpiece
genre|장르|my favourite genre of film
critic|평론가|a respected theatre critic
publish|출판하다|publish a collection of poems
entertainment|오락|a cheap form of entertainment
fiction|소설, 허구|a popular work of fiction
identity|정체성|a strong sense of cultural identity
custom|관습|respect every local custom
festival|축제|celebrate the annual harvest festival
ancestor|조상|a distant ancestor from Spain
rumour|소문|spread a false rumour online
publicity|홍보, 관심|receive a lot of publicity
creative|창의적인|a highly creative designer
globalisation|세계화|the effects of globalisation on culture
subscribe|구독하다|subscribe to a weekly magazine
documentary|다큐멘터리|watch a documentary about whales
persuade|설득하다|persuade people to buy products
visual|시각적인|a powerful visual image
portray|묘사하다|portray women in a positive way`);
addV('sci', '과학', `
hypothesis|가설|test a scientific hypothesis
experiment|실험|conduct a controlled experiment
laboratory|실험실|work in a modern laboratory
evidence|증거|find convincing evidence
theory|이론|propose a new theory
gravity|중력|the force of gravity
organism|유기체|a tiny living organism
molecule|분자|a single molecule of water
evolution|진화|the theory of evolution
genetic|유전의|a rare genetic disorder
satellite|위성|launch a weather satellite
orbit|궤도|travel in orbit around the Earth
particle|입자|the smallest particle of dust
species|종|discover a new species of frog
observation|관찰|careful observation of animals
phenomenon|현상|explain a natural phenomenon
measurement|측정|an accurate measurement of speed
analyse|분석하다|analyse the results carefully
predict|예측하다|predict the path of the storm
fossil|화석|find a fossil in the rock
bacteria|세균|kill harmful bacteria in food
temperature|온도|a sudden drop in temperature
equipment|장비|buy expensive laboratory equipment
formula|공식|a complex mathematical formula
astronomy|천문학|study astronomy at university
microscope|현미경|look through a powerful microscope
reproduce|번식하다, 재현하다|reproduce the same results
mammal|포유류|the largest mammal on Earth
predator|포식자|escape from a dangerous predator
friction|마찰|reduce friction between the surfaces`);
addV('essay', '에세이 필수', `
significant|상당한|a significant increase in sales
consequence|결과|a direct consequence of the policy
advantage|이점|the main advantage of this plan
drawback|단점|a serious drawback of the system
outweigh|~보다 크다|the benefits outweigh the costs
inevitable|피할 수 없는|an inevitable result of progress
contribute|기여하다|contribute to economic growth
tackle|해결하려 애쓰다|tackle the root of the problem
implement|시행하다|implement a new strategy
beneficial|유익한|beneficial to both sides
detrimental|해로운|detrimental to our health
crucial|결정적인|play a crucial role in society
fundamental|근본적인|a fundamental change in attitude
controversy|논란|cause a great deal of controversy
perspective|관점|see it from another perspective
alternative|대안|look for a cheaper alternative
tendency|경향|a tendency to spend too much
rapid|빠른|a period of rapid growth
decline|감소|a steady decline in numbers
fluctuate|변동하다|fluctuate throughout the year
proportion|비율|a large proportion of the population
majority|다수|the vast majority of students
approximately|대략|approximately half of the total
considerable|상당한|a considerable amount of time
adequate|충분한, 적절한|provide adequate food and shelter
emphasise|강조하다|emphasise the importance of sleep
justify|정당화하다|justify the high cost
encourage|장려하다|encourage children to read more
prohibit|금지하다|prohibit smoking in public places
exaggerate|과장하다|exaggerate the size of the problem`);
