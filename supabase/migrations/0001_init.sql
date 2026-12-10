-- 물어볼 어른 (Someone to Ask): schema, RLS, seed. Safe to run many times.
create extension if not exists pgcrypto;

create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ko text not null,
  name_en text not null,
  occupation text,
  biography text,
  portrait_url text,
  portrait_credit text,
  scene_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  label text,
  keywords text[] not null default '{}',
  display_order integer not null default 0
);

create table if not exists public.perspectives (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  person_id uuid not null references public.people(id) on delete cascade,
  title text not null,
  historical_context text not null,
  takeaway_question text not null,
  source_title text,
  source_url text,
  display_order integer not null default 0,
  published boolean not null default true,
  unique (topic_id, person_id)
);

-- Row Level Security: anonymous visitors may only read. No insert/update/delete policy exists,
-- so writes from anon and authenticated roles are rejected.
alter table public.people enable row level security;
alter table public.topics enable row level security;
alter table public.perspectives enable row level security;

drop policy if exists "public read people" on public.people;
create policy "public read people" on public.people for select to anon, authenticated using (true);
drop policy if exists "public read topics" on public.topics;
create policy "public read topics" on public.topics for select to anon, authenticated using (true);
drop policy if exists "public read published perspectives" on public.perspectives;
create policy "public read published perspectives" on public.perspectives for select to anon, authenticated using (published);

revoke insert, update, delete, truncate on public.people, public.topics, public.perspectives from anon, authenticated;
grant select on public.people, public.topics, public.perspectives to anon, authenticated;

-- Seed: 13 people
insert into public.people (slug, name_ko, name_en, occupation, biography, portrait_url, portrait_credit, scene_type) values
  ('yi-sun-sin', '이순신', 'Yi Sun-sin', '조선의 무신', '1545~1598. 무과에 한 번 낙방한 뒤 다시 응시해 급제한 조선의 장수.', null, '초상 자료 확인 전. 활자 도판으로 대체', 'joseon-gate'),
  ('kim-gu', '김구', 'Kim Gu', '독립운동가', '1876~1949. 과거시험에서 뜻을 이루지 못한 뒤 교육과 독립운동의 길을 걸었다.', null, '초상 자료 확인 전. 활자 도판으로 대체', 'hanok-brush'),
  ('jeong-yak-yong', '정약용', 'Jeong Yak-yong', '조선 후기 실학자', '1762~1836. 강진 유배 시기에 연구와 집필을 이어간 학자.', null, '초상 자료 확인 전. 활자 도판으로 대체', 'gangjin-dasan'),
  ('confucius', '공자', 'Confucius', '사상가, 교육자', '기원전 551~479. 제자마다 다른 답을 건넨 기록이 논어에 남아 있다.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Confucius_Tang_Dynasty.jpg?width=640', '전(傳) 오도자, 공자상. Public domain, Wikimedia Commons', 'ancient-mountain'),
  ('marie-curie', '마리 퀴리', 'Marie Curie', '물리학자, 화학자', '1867~1934. 가정교사로 일하며 언니의 학업을 도운 뒤 파리에서 공부했다.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Marie_Curie_c1920.jpg?width=640', 'Henri Manuel, c.1920. Public domain, Wikimedia Commons', 'paris-lab'),
  ('florence-nightingale', '플로렌스 나이팅게일', 'Florence Nightingale', '간호사, 통계학자', '1820~1910. 가족의 반대 속에서 간호의 길을 택했다.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Florence_Nightingale_(H_Hering_NPG_x82368).jpg?width=640', 'Henry Hering, c.1860. Public domain, Wikimedia Commons', 'ward-lamp'),
  ('benjamin-franklin', '벤저민 프랭클린', 'Benjamin Franklin', '인쇄업자, 저술가, 정치가', '1706~1790. 인쇄소 견습공으로 시작해 활동 영역을 넓혔다.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Benjamin_Franklin_by_Joseph_Duplessis_1778.jpg?width=640', 'Joseph Siffred Duplessis, 1778. Public domain, Wikimedia Commons', 'print-shop'),
  ('steve-jobs', '스티브 잡스', 'Steve Jobs', 'Apple 공동 창업자', '1955~2011. 리드대학교를 그만둔 뒤에도 관심 있는 수업을 청강했다.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Steve_Jobs_Headshot_2010-CROP.jpg?width=640', 'Matthew Yohe, 2010. CC BY-SA 3.0, Wikimedia Commons', 'calligraphy'),
  ('bill-gates', '빌 게이츠', 'Bill Gates', 'Microsoft 공동 창업자', '1955~. 하버드 재학 중 폴 앨런과 소프트웨어 사업을 시작했다.', null, '초상 자료 확인 전. 활자 도판으로 대체', 'campus-computer'),
  ('jeff-bezos', '제프 베이조스', 'Jeff Bezos', 'Amazon 창업자', '1964~. 금융회사를 떠나 인터넷 서점을 창업했다.', null, '초상 자료 확인 전. 활자 도판으로 대체', 'bookstore'),
  ('jensen-huang', '젠슨 황', 'Jensen Huang', 'NVIDIA 공동 창업자', '1963~. 젊은 시절 데니스 레스토랑에서 일했다.', null, '초상 자료 확인 전. 활자 도판으로 대체', 'diner-chip'),
  ('warren-buffett', '워런 버핏', 'Warren Buffett', '투자자', '1930~. 뉴욕에서 경험을 쌓은 뒤 고향 오마하로 돌아갔다.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Warren_Buffett_KU_Visit.jpg?width=640', 'Mark Hirschey, 2005. CC BY-SA 2.0, Wikimedia Commons', 'omaha-ledger'),
  ('michael-burry', '마이클 버리', 'Michael Burry', '투자자, 전직 의사', '1971~. 신경과 전공의로 일하며 투자 연구를 병행했다.', null, '사용 가능한 라이선스의 초상 없음. 활자 도판으로 대체', 'hospital-report')
on conflict (slug) do update set
  name_ko = excluded.name_ko, name_en = excluded.name_en, occupation = excluded.occupation,
  biography = excluded.biography, portrait_url = excluded.portrait_url,
  portrait_credit = excluded.portrait_credit, scene_type = excluded.scene_type;

-- Seed: 8 topics
insert into public.topics (slug, title, label, keywords, display_order) values
  ('leave', '휴학을 해도 괜찮을까요?', '휴학', array['휴학','자퇴','학기','학교','학업중단','쉬고 싶']::text[], 1),
  ('major', '전공을 잘못 고른 것 같아요.', '전공', array['전공','학과','적성','전과','복수전공','진로 변경']::text[], 2),
  ('move', '일을 위해 다른 지역으로 떠나야 할까요?', '이동', array['이사','해외','유학','서울','지방','타지','이민']::text[], 3),
  ('path', '취업, 대학원, 시험 중 무엇을 선택해야 할까요?', '진로', array['취업','대학원','창업','시험','공무원','이직']::text[], 4),
  ('family', '가족이 바라는 미래와 제가 원하는 미래가 달라요.', '가족', array['부모님','가족','아버지','어머니','반대','기대']::text[], 5),
  ('behind', '나만 뒤처지고 있는 것 같아요.', '뒤처짐', array['비교','나이','늦었','뒤처','친구','조급']::text[], 6),
  ('failure', '실패했어요. 다시 도전해도 될까요?', '실패', array['탈락','떨어졌','실패','거절','재도전','불합격']::text[], 7),
  ('lost', '제가 뭘 하고 싶은지 모르겠어요.', '막막함', array['무기력','모르겠','꿈','목표','하고 싶은']::text[], 8)
on conflict (slug) do update set
  title = excluded.title, label = excluded.label, keywords = excluded.keywords, display_order = excluded.display_order;

-- Seed: 24 perspectives
insert into public.perspectives (topic_id, person_id, title, historical_context, takeaway_question, source_title, source_url, display_order, published)
select t.id, p.id, v.title, v.historical_context, v.takeaway_question, v.source_title, v.source_url, v.display_order, true
from (values
  ('leave', 'bill-gates', '돌아갈 수 있는 선택지', '빌 게이츠는 하버드대학교에 다니던 중 폴 앨런과 소프트웨어 사업을 시작했습니다.

1975년 가을 학기에 학교로 돌아가지 않았지만, 1976년에는 두 학기 동안 다시 학교에 다녔습니다.

그의 진로는 한 번의 결정으로 완성되지 않았습니다.', '휴학 후 언제까지 복학할 수 있고, 그동안 유지할 수 있는 학교의 지원은 무엇인가요?', 'Harvard Gazette, Dawn of a Revolution', 'https://news.harvard.edu/gazette/story/2013/09/dawn-of-a-revolution/', 1),
  ('leave', 'steve-jobs', '계속 배우고 싶은 것 하나', '스티브 잡스는 대학에 입학한 지 6개월 만에 리드대학교를 그만두었습니다.

이후에도 약 18개월 동안 관심 있는 수업을 청강했습니다.

그중 하나가 훗날 매킨토시의 서체 디자인에 영향을 준 캘리그래피 수업이었습니다.', '휴학하더라도 관심 있는 수업을 청강하거나 학교 프로그램에 참여할 수 있을까요?', 'Stanford University, 2005 Commencement Address', 'https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says', 2),
  ('leave', 'marie-curie', '공부와 일의 순서', '마리 퀴리는 파리에서 공부하기 전 가정교사로 일하며 언니의 학업을 지원했습니다.

일하는 동안에도 수학과 과학을 공부했고, 이후 자신의 학업을 이어갔습니다.', '한 학기 동안 일한다면 어떤 경험과 자금을 확보해야 다시 공부를 시작하는 데 도움이 될까요?', 'American Institute of Physics, Marie Curie', 'https://history.aip.org/exhibits/curie/polgirl2.htm', 3),
  ('major', 'michael-burry', '다른 분야를 먼저 경험해 보기', '마이클 버리는 의학을 공부하고 신경과 전공의로 일하면서 투자 연구를 병행했습니다.

남는 시간에 기업의 보고서를 읽고 분석한 내용을 기록했고, 이후 투자 분야로 진로를 옮겼습니다.', '전공을 바꾸기 전에 관심 있는 분야의 프로젝트에 직접 참여해 볼 방법이 있을까요?', 'Michael Lewis, Betting on the Blind Side (Vanity Fair)', 'https://www.vanityfair.com/news/2010/04/michael-lewis-excerpt-201004', 1),
  ('major', 'kim-gu', '내가 원했던 길을 다시 살펴보기', '김구는 어린 시절 한학을 공부했고, 열일곱 살에 과거시험에 응시했지만 뜻을 이루지 못했습니다.

이후 그가 걸어간 길은 처음 준비했던 과거시험과 전혀 다른 방향으로 이어졌습니다.', '지금 공부하는 분야 자체가 맞지 않는지, 현재의 학교나 수업 방식이 맞지 않는지 어떻게 구분할 수 있을까요?', '한국민족문화대백과사전, 김구', 'https://encykorea.aks.ac.kr/Article/E0008753', 2),
  ('major', 'confucius', '사람마다 필요한 선택은 다르다', '논어 선진편에는 자로와 염유가 같은 질문을 했지만 서로 다른 답을 받은 기록이 있습니다.

공자는 앞서 행동하는 제자에게는 신중함을, 주저하는 제자에게는 실천을 권했습니다.', '제 성향과 경험을 잘 아는 분이 보시기에 지금 제가 직접 시도해 봐야 할 일은 무엇인가요?', '논어 선진편, 동양고전종합DB', 'https://db.cyberseodang.or.kr/front/sabuList/BookMain.do?bnCode=jti_1h0202&titleId=C98', 3),
  ('move', 'jeong-yak-yong', '멀어져도 이어갈 수 있는 관계', '정약용은 강진에서 오랜 유배 생활을 했습니다.

가족과 떨어진 환경에서도 편지를 통해 자녀들에게 공부와 삶에 관한 생각을 전했습니다.

그의 유배는 스스로 선택한 이직이나 이주와는 다른 상황이었습니다.', '다른 지역으로 이동하더라도 지금의 중요한 관계를 어떤 방식으로 이어갈 수 있을까요?', '한국민족문화대백과사전, 정약용', 'https://encykorea.aks.ac.kr/Article/E0050549', 1),
  ('move', 'warren-buffett', '나에게 유리한 환경', '워런 버핏은 뉴욕에서 일하며 경험을 쌓은 뒤 1956년에 고향 오마하로 돌아갔습니다.

그는 이후에도 오마하를 중심으로 오랜 기간 사업을 이어갔습니다.', '이 일을 하기 위해 반드시 그 도시에 있어야 하는지, 다른 지역에서도 가능한 조건은 무엇인가요?', 'Berkshire Hathaway, 2025년 11월 서한', 'https://www.berkshirehathaway.com/news/nov1025.pdf', 2),
  ('move', 'benjamin-franklin', '어디서든 활용할 수 있는 기술', '벤저민 프랭클린은 보스턴에서 인쇄 기술을 배웠습니다.

이후 필라델피아로 이동해 인쇄 분야에서 일하며 자신의 활동 영역을 넓혀갔습니다.', '새로운 지역에 도착했을 때 바로 활용할 수 있는 제 기술과 경력은 무엇인가요?', 'U.S. National Park Service, Benjamin Franklin', 'https://www.nps.gov/inde/learn/historyculture/people-franklin-resume.htm', 3),
  ('path', 'jeff-bezos', '시도하지 않았을 때의 후회', '제프 베이조스는 뉴욕의 금융회사에서 일하던 중 인터넷 서점 창업을 고민했습니다.

상사는 그에게 48시간 더 생각해 보라고 권했습니다.

그는 훗날 도전하지 않은 것을 오래 후회할 것 같아 창업을 선택했다고 회고했습니다.', '지금 선택하지 않으면 다시 얻기 어려운 기회는 어떤 것인가요?', 'Princeton University, 2010 Baccalaureate Remarks', 'https://www.princeton.edu/news/2010/05/30/2010-baccalaureate-remarks', 1),
  ('path', 'yi-sun-sin', '다시 도전하기까지 필요한 시간', '이순신은 1572년 무과 시험에서 말을 타던 중 낙마해 시험을 통과하지 못했습니다.

이후 다시 준비했고 1576년에 무과에 합격했습니다.', '이 시험을 준비하려면 어느 정도의 시간과 생활비가 필요하고, 다음 기회는 언제인가요?', '서울특별시, 이순신의 무과 응시 기록', 'https://mediahub.seoul.go.kr/archives/2009898', 2),
  ('path', 'marie-curie', '모든 것을 한 번에 결정하지 않아도 된다', '마리 퀴리와 언니 브로냐는 서로의 학업을 순서대로 지원하기로 약속했습니다.

먼저 언니의 학업을 돕고, 이후 마리 퀴리가 공부할 기회를 마련했습니다.', '먼저 취업한 뒤 대학원에 진학하는 방법과 바로 진학하는 방법은 어떤 차이가 있을까요?', 'American Institute of Physics, Marie Curie', 'https://history.aip.org/exhibits/curie/polgirl2.htm', 3),
  ('family', 'florence-nightingale', '원하는 일을 직접 경험하기', '부유한 가정에서 성장한 나이팅게일은 당시 가족의 반대에도 간호사의 길을 희망했습니다.

1851년에는 독일에서 간호 교육을 받았습니다.', '제가 원하는 직업의 실제 업무와 근무 환경을 직접 경험해 볼 기회가 있을까요?', 'National Army Museum, Florence Nightingale', 'https://www.nam.ac.uk/explore/florence-nightingale-lady-lamp', 1),
  ('family', 'confucius', '서로 다른 입장에서 대화하기', '공자는 제자에게 조언할 때 그 사람의 성향과 처한 상황을 함께 고려했습니다.

같은 질문에 서로 다른 답을 하기도 했습니다.', '부모님이 제 선택을 걱정하시는 가장 구체적인 이유가 무엇인지 먼저 여쭤봐도 될까요?', '논어 선진편, 동양고전종합DB', 'https://db.cyberseodang.or.kr/front/sabuList/BookMain.do?bnCode=jti_1h0202&titleId=C98', 2),
  ('family', 'steve-jobs', '선택에 따르는 현실적인 비용', '스티브 잡스는 대학에 다니던 시절, 부모님의 오랜 저축이 등록금으로 사용되고 있다는 사실을 중퇴를 고민한 이유 중 하나로 설명했습니다.', '제가 원하는 진로에 필요한 비용 중 직접 부담할 수 있는 부분은 어디까지일까요?', 'Stanford University, 2005 Commencement Address', 'https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says', 3),
  ('behind', 'yi-sun-sin', '다음 기회까지의 시간', '이순신이 첫 무과 시험에서 낙방한 해는 1572년, 다시 도전해 합격한 해는 1576년이었습니다.

두 결과 사이에는 4년이라는 시간이 있었습니다.', '남들의 합격 시기와 별개로, 앞으로 3개월 동안 제가 확인할 수 있는 진전은 무엇일까요?', '서울특별시, 이순신의 무과 응시 기록', 'https://mediahub.seoul.go.kr/archives/2009898', 1),
  ('behind', 'marie-curie', '남들에게 보이지 않는 시간', '마리 퀴리는 자신의 학업을 시작하기 전 가족의 공부를 지원하기 위해 일했습니다.

그 시간에도 혼자 수학과 과학을 공부했습니다.', '지금까지 제가 감당해 온 책임과 경험을 앞으로의 진로에 어떻게 활용할 수 있을까요?', 'American Institute of Physics, Marie Curie', 'https://history.aip.org/exhibits/curie/polgirl2.htm', 2),
  ('behind', 'jeong-yak-yong', '주어진 시간에 쌓을 수 있는 것', '정약용은 강진에서 오랜 유배 생활을 하면서 연구와 집필 활동을 이어갔습니다.

대표적인 저술인 목민심서도 이 시기의 작업과 연결됩니다.', '지금 환경에서 꾸준히 쌓아 나중에 보여줄 수 있는 결과물은 무엇일까요?', '한국민족문화대백과사전, 목민심서', 'https://encykorea.aks.ac.kr/Article/E0018631', 3),
  ('failure', 'warren-buffett', '다른 곳에서 배우는 기회', '워런 버핏은 하버드 경영대학원에 지원했지만 입학 허가를 받지 못했습니다.

이후 자신이 읽었던 책의 저자인 벤저민 그레이엄과 데이비드 도드가 컬럼비아대학교에서 가르친다는 사실을 알게 됐습니다.

그는 컬럼비아에서 공부할 기회를 얻었습니다.', '이번에 지원했던 곳 외에도 제가 배우고 싶은 것을 배울 수 있는 사람이나 기관이 있을까요?', 'Warren Buffett Q&A Transcript (Kingswell)', 'https://www.kingswell.io/p/warren-buffett-q-and-a-transcript-7bc', 1),
  ('failure', 'yi-sun-sin', '실패한 지점을 구체적으로 살피기', '첫 무과 시험에서 낙마했던 이순신은 이후 시험에 다시 응시해 합격했습니다.', '이번에 제가 부족했던 부분이 무엇이고, 다시 준비한다면 어떤 부분을 먼저 바꾸면 좋을지 구체적으로 알려주실 수 있을까요?', '서울특별시, 이순신의 무과 응시 기록', 'https://mediahub.seoul.go.kr/archives/2009898', 2),
  ('failure', 'kim-gu', '목표에 도달하는 다른 경로', '김구는 과거시험에서 뜻을 이루지 못한 뒤 다양한 경험을 거쳐 교육과 독립운동에 힘을 쏟았습니다.', '제가 원했던 목표를 이루기 위해 이번 지원 외에 시도할 수 있는 다른 경로가 있을까요?', '한국민족문화대백과사전, 백범일지', 'https://encykorea.aks.ac.kr/Article/E0022125', 3),
  ('lost', 'jensen-huang', '지금 맡은 일에서 발견하기', '젠슨 황은 젊은 시절 데니스 레스토랑에서 설거지 등의 일을 경험했습니다.

훗날 그는 이 경험을 공개 인터뷰에서 직접 이야기했고, NVIDIA의 창업 논의 역시 데니스에서 이루어졌습니다.', '제가 지금 맡고 있는 일 중에서 다른 사람들이 특히 잘한다고 평가하는 부분은 무엇인가요?', 'Stanford Graduate School of Business, Jensen Huang', 'https://www.gsb.stanford.edu/insights/jensen-huang-how-use-first-principles-thinking-drive-decisions', 1),
  ('lost', 'steve-jobs', '쓸모를 몰라도 끌리는 것', '스티브 잡스는 캘리그래피를 배울 당시 그것이 미래에 어떻게 사용될지 알지 못했습니다.

약 10년 후 매킨토시를 설계하면서 그때 배운 서체와 글자 간격에 관한 지식을 활용했습니다.', '당장 취업에 도움이 되지 않더라도 제가 한 번쯤 배워볼 만한 수업이나 활동이 있을까요?', 'Stanford University, 2005 Commencement Address', 'https://news.stanford.edu/stories/2005/06/youve-got-find-love-jobs-says', 2),
  ('lost', 'benjamin-franklin', '다른 사람의 일을 가까이에서 배우기', '벤저민 프랭클린은 어린 시절 인쇄소에서 견습공으로 일하며 기술과 지식을 습득했습니다.

이후 글쓰기와 출판 등 다양한 활동으로 이어갔습니다.', '관심 있는 분야의 사람을 만나 하루 동안 실제 업무를 관찰해 볼 수 있을까요?', 'U.S. National Park Service, Benjamin Franklin', 'https://www.nps.gov/inde/learn/historyculture/people-franklin-resume.htm', 3)
) as v(topic_slug, person_slug, title, historical_context, takeaway_question, source_title, source_url, display_order)
join public.topics t on t.slug = v.topic_slug
join public.people p on p.slug = v.person_slug
on conflict (topic_id, person_id) do update set
  title = excluded.title, historical_context = excluded.historical_context,
  takeaway_question = excluded.takeaway_question, source_title = excluded.source_title,
  source_url = excluded.source_url, display_order = excluded.display_order, published = true;

-- Check: expect 13 / 8 / 24
select (select count(*) from public.people) as people,
       (select count(*) from public.topics) as topics,
       (select count(*) from public.perspectives) as perspectives;
