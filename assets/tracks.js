// 수익화 대시보드 트랙 — 플랫폼별 "처음부터 첫 수익까지" 단계와 기준 수치
// 기준은 2026-12-01 조사 기준. checked:true 는 공식 페이지에서 수치를 직접 확인한 것,
// false 는 공식 페이지에서 숫자를 확인하지 못해 2차 자료를 참고한 것(앱 수익화 탭에서 꼭 다시 확인).
window.ML_TRACKS = [
  {
    id: "youtube",
    name: "유튜브",
    icon: "📺",
    goal: "YPP 가입 → 첫 광고·팬 펀딩 수익",
    checkIn: "YouTube 스튜디오 → 수익 창출 탭",
    source: { checked: true, text: "YouTube 고객센터 72851 (YPP 자격 요건)에서 2026-11-30 수치 확인" },
    metrics: [
      { id: "subs", label: "구독자", unit: "명", targets: [{ v: 500, label: "팬 펀딩 단계" }, { v: 1000, label: "광고 수익 단계" }] },
      { id: "hours12m", label: "최근 12개월 롱폼 공개 시청 시간", unit: "시간", targets: [{ v: 3000, label: "팬 펀딩" }, { v: 4000, label: "광고 수익" }] },
      { id: "shorts90", label: "최근 90일 Shorts 유효 조회수", unit: "회", targets: [{ v: 3000000, label: "팬 펀딩" }, { v: 10000000, label: "광고 수익" }] }
    ],
    stages: [
      { title: "준비", steps: [
        { t: "Google 계정 2단계 인증 켜기", how: "YPP 필수 조건이에요. 계정 보안 → 2단계 인증.", link: { label: "Google 계정 보안", url: "https://myaccount.google.com/security" } },
        { t: "채널 만들고 주제 1개 정하기", how: "주제를 좁힐수록 추천에 잘 걸려요. 채널 이름·프로필·소개 3가지를 주제에 맞춰요." },
        { t: "고급 기능 사용 설정(전화 인증)", how: "스튜디오 → 설정 → 채널 → 기능 사용 자격요건. 긴 영상·맞춤 썸네일이 열려요.", link: { label: "YouTube 스튜디오", url: "https://studio.youtube.com/" } }
      ] },
      { title: "콘텐츠 쌓기", steps: [
        { t: "90일 안에 공개 영상 3개 이상 올리기", how: "팬 펀딩 단계의 조건이에요. 쇼츠도 포함돼요." },
        { t: "쇼츠 주 3회 루틴으로 30개 쌓기", how: "같은 틀 반복(양산형)은 수익 정지 대상. 직접 해설·편집을 더하세요." },
        { t: "AI 합성 콘텐츠 표시 규칙 확인", how: "사실처럼 보이는 AI 합성 장면은 업로드할 때 '변경되거나 합성된 콘텐츠'를 체크해요." }
      ] },
      { title: "자격 달성", steps: [
        { t: "구독자 500명 + 시청 시간 3,000시간 또는 Shorts 300만 회", how: "팬 펀딩 단계(멤버십·슈퍼챗·쇼핑) 기준. 아래 수치 칸에 숫자를 적어 두면 남은 양이 보여요." },
        { t: "구독자 1,000명 + 시청 시간 4,000시간 또는 Shorts 1,000만 회", how: "광고 수익 단계 기준. Shorts 피드 시청 시간은 4,000시간에 포함되지 않아요." }
      ] },
      { title: "신청", steps: [
        { t: "스튜디오 수익 창출 탭에서 약관 검토·동의", how: "자격이 되면 '신청' 버튼이 열려요.", link: { label: "YPP 자격 요건(공식)", url: "https://support.google.com/youtube/answer/72851?hl=ko" } },
        { t: "애드센스 계정 연결", how: "이미 있는 애드센스가 있으면 그 계정을 연결해요(1인 1계정)." },
        { t: "채널 검토 결과 받기", how: "검토는 보통 한 달 안팎 걸려요. 거절되면 30일 뒤 다시 신청할 수 있어요." }
      ] },
      { title: "첫 수익", steps: [
        { t: "애드센스 지급 정보·미국 세금 정보(W-8BEN) 제출", how: "제출하지 않으면 미국 시청 수익에서 더 많이 원천징수될 수 있어요.", link: { label: "애드센스", url: "https://adsense.google.com/" } },
        { t: "지급 기준액 도달 → 첫 입금 확인", how: "해외 수익은 원천징수가 안 되니 다음 해 5월 종합소득세 신고를 챙겨요." }
      ] }
    ]
  },
  {
    id: "naverblog",
    name: "네이버 블로그",
    icon: "🟢",
    goal: "애드포스트 승인 → 클립·브랜드커넥트로 확장",
    checkIn: "애드포스트 → 미디어 관리 / 네이버 클립 → 크리에이터 센터",
    source: { checked: false, text: "애드포스트 심사 항목(운영 기간·방문자·글 수)은 네이버 보도자료 기준이고 구체 수치는 공개되지 않았어요. 네이버 클립 기준(팔로워 1,000·90일 300만 회)은 고객센터에서 확인." },
    metrics: [
      { id: "posts", label: "전체 글 수", unit: "개", targets: [{ v: 50, label: "참고 목표" }] },
      { id: "dailyUv", label: "일 방문자", unit: "명", targets: [{ v: 100, label: "참고 목표" }] },
      { id: "clipFollowers", label: "클립 팔로워", unit: "명", targets: [{ v: 1000, label: "클립 인센티브" }] },
      { id: "clip90", label: "최근 90일 클립 유효 조회수", unit: "회", targets: [{ v: 3000000, label: "클립 인센티브" }] }
    ],
    stages: [
      { title: "준비", steps: [
        { t: "네이버 블로그 개설·주제 정하기", how: "블로그 홈 → 내 블로그. 카테고리를 주제 하나로 정리해요.", link: { label: "네이버 블로그", url: "https://section.blog.naver.com/" } },
        { t: "네이버 계정 실명 인증 확인", how: "애드포스트 가입과 수입 지급에 필요해요." }
      ] },
      { title: "콘텐츠 쌓기", steps: [
        { t: "주 3회 이상 직접 경험이 담긴 글 쓰기", how: "사진·후기·비교처럼 직접 해 본 내용이 검색에 오래 남아요." },
        { t: "개설 후 90일 이상 꾸준히 운영", how: "운영 기간이 심사 항목이에요(90일은 많이 알려진 기준이지만 공식 수치는 아님)." }
      ] },
      { title: "신청", steps: [
        { t: "애드포스트 가입 → 블로그 미디어 등록", how: "운영 기간·지난달 방문자(UV)·페이지뷰·글 수로 심사해요.", link: { label: "네이버 애드포스트", url: "https://adpost.naver.com/" } },
        { t: "심사 결과 확인, 거절 시 글 더 쌓고 재신청", how: "거절돼도 불이익은 없어요." }
      ] },
      { title: "확장", steps: [
        { t: "네이버 클립 숏폼 올리기", how: "클립 팔로워 1,000명 + 최근 90일 유효 조회수 300만 회면 광고 인센티브 대상.", link: { label: "클립 인센티브(공식)", url: "https://help.naver.com/service/30048/contents/24456?lang=ko" } },
        { t: "브랜드커넥트 가입해 협찬·쇼핑 커넥트 받기", how: "제휴 링크 글 첫머리에 경제적 이해관계 문구를 넣어요.", link: { label: "브랜드커넥트", url: "https://brandconnect.naver.com/" } }
      ] },
      { title: "첫 수익", steps: [
        { t: "애드포스트 수입 지급 정보 등록", how: "지급 계좌·주민번호 정보를 등록해야 지급돼요." },
        { t: "첫 지급 확인", how: "국내 지급은 원천징수 후 들어와요. 다른 수입과 합쳐 종합소득세 대상인지 확인." }
      ] }
    ]
  },
  {
    id: "instagram",
    name: "인스타그램",
    icon: "📸",
    goal: "프로페셔널 계정 → 선물·구독·브랜드 콘텐츠",
    checkIn: "인스타그램 앱 → 프로페셔널 대시보드 → 수익화 상태",
    source: { checked: false, text: "선물·구독의 팔로워 기준은 공식 도움말에서 숫자를 확인하지 못했어요(2차 자료: 구독 1만 명, 선물은 자료마다 500·5,000명). 앱의 '수익화 상태'가 실제 기준이에요." },
    metrics: [
      { id: "followers", label: "팔로워", unit: "명", targets: [{ v: 10000, label: "구독 기능(2차 자료)" }] },
      { id: "reels30", label: "최근 30일 릴스 수", unit: "개", targets: [{ v: 12, label: "주 3회 루틴" }] }
    ],
    stages: [
      { title: "준비", steps: [
        { t: "프로페셔널(크리에이터) 계정으로 전환", how: "설정 → 계정 유형 및 도구 → 프로페셔널 계정으로 전환." },
        { t: "주제·프로필·하이라이트 정리", how: "누가 무엇을 보러 오는 계정인지 한 줄로 보이게 해요." }
      ] },
      { title: "콘텐츠 쌓기", steps: [
        { t: "원본 릴스 주 3회 올리기", how: "다른 앱 워터마크가 붙은 재업로드는 추천에서 밀려요." },
        { t: "만 18세 이상·정책 위반 없음 확인", how: "수익화 도구는 파트너 수익화 정책과 커뮤니티 가이드라인을 지켜야 열려요." }
      ] },
      { title: "자격 확인", steps: [
        { t: "프로페셔널 대시보드에서 수익화 상태 확인", how: "위반이 있으면 여기 표시돼요. 내 계정이 쓸 수 있는 도구가 나와요." },
        { t: "선물(Gifts) 켜기", how: "릴스에서 팬이 보내는 선물로 수익이 생겨요.", link: { label: "인스타그램 도움말", url: "https://help.instagram.com/" } },
        { t: "팔로워 1만 명 이후 구독 기능 신청", how: "구독자 전용 스토리·라이브·배지를 열 수 있어요." }
      ] },
      { title: "브랜드 수익", steps: [
        { t: "크리에이터 마켓플레이스 프로필 채우기", how: "브랜드가 협업할 크리에이터를 찾는 곳이에요.", link: { label: "Instagram for Creators", url: "https://creators.instagram.com/" } },
        { t: "협찬 게시물에 '유료 파트너십' 표시", how: "표시하지 않으면 공정위 지침·인스타 정책 위반이에요." }
      ] },
      { title: "첫 수익", steps: [
        { t: "지급 계정(정산 정보) 설정", how: "프로페셔널 대시보드 → 수익화 → 지급 설정." },
        { t: "첫 정산 확인", how: "해외 지급이면 종합소득세 신고를 직접 해야 해요." }
      ] }
    ]
  },
  {
    id: "tiktok",
    name: "틱톡",
    icon: "🎵",
    goal: "크리에이터 리워드 프로그램 가입",
    checkIn: "TikTok Studio → 수익화",
    source: { checked: false, text: "크리에이터 리워드 기준(팔로워 1만·최근 30일 조회수 10만·1분 넘는 원본 영상, 한국은 만 19세 이상)은 여러 자료가 일치하지만 틱톡이 국가 목록을 공식 공개하지 않아요. TikTok Studio 화면이 실제 기준." },
    metrics: [
      { id: "followers", label: "팔로워", unit: "명", targets: [{ v: 10000, label: "리워드 프로그램" }] },
      { id: "views30", label: "최근 30일 조회수", unit: "회", targets: [{ v: 100000, label: "리워드 프로그램" }] }
    ],
    stages: [
      { title: "준비", steps: [
        { t: "개인(크리에이터) 계정인지 확인", how: "비즈니스 계정은 리워드 프로그램에 가입할 수 없어요." },
        { t: "만 19세 이상 확인(한국 거주 기준)", how: "한국은 다른 나라(만 18세)보다 1살 높아요." }
      ] },
      { title: "콘텐츠 쌓기", steps: [
        { t: "1분 넘는 원본 영상 꾸준히 올리기", how: "리워드는 1분 넘는 고품질 원본 영상만 집계돼요." },
        { t: "한 주제로 시리즈 만들기", how: "같은 주제가 이어지면 팔로우 전환이 빨라요." }
      ] },
      { title: "자격 달성", steps: [
        { t: "팔로워 1만 명", how: "아래 수치 칸에 적어 두면 남은 수가 보여요." },
        { t: "최근 30일 조회수 10만 회", how: "TikTok Studio → 분석에서 확인." }
      ] },
      { title: "신청", steps: [
        { t: "TikTok Studio → 수익화 → 크리에이터 리워드 프로그램 신청", how: "자격이 되면 신청 버튼이 열려요.", link: { label: "TikTok 고객센터", url: "https://support.tiktok.com/ko/business-and-creator" } },
        { t: "승인 후 1분 넘는 영상으로 리워드 쌓기", how: "승인 전에 올린 영상은 집계되지 않을 수 있어요." }
      ] },
      { title: "첫 수익", steps: [
        { t: "지급 정보 등록", how: "수익화 → 잔액 → 지급 방법." },
        { t: "첫 출금 확인", how: "해외 지급 수익은 종합소득세 신고 대상이에요." }
      ] }
    ]
  },
  {
    id: "facebook",
    name: "페이스북",
    icon: "📘",
    goal: "프로페셔널 모드 → 콘텐츠 수익화 참여",
    checkIn: "페이스북 앱 → 프로페셔널 대시보드 → 수익화",
    source: { checked: false, text: "콘텐츠 수익화는 초대·관심 등록 방식이고, 팔로워 기준은 자료마다 달라요(500~1만). 프로페셔널 대시보드의 수익화 탭이 실제 기준." },
    metrics: [
      { id: "followers", label: "팔로워", unit: "명", targets: [] },
      { id: "reels30", label: "최근 30일 원본 릴스 수", unit: "개", targets: [{ v: 12, label: "주 3회 루틴" }] }
    ],
    stages: [
      { title: "준비", steps: [
        { t: "프로필에서 프로페셔널 모드 켜기(또는 페이지 만들기)", how: "프로필 → ⋯ → 프로페셔널 모드 켜기." },
        { t: "만 18세 이상·정책 위반 없음 확인", how: "파트너 수익화 정책과 콘텐츠 수익화 정책을 지켜야 해요." }
      ] },
      { title: "콘텐츠 쌓기", steps: [
        { t: "원본 릴스·사진·글 주 3회 올리기", how: "다른 사람 영상을 다시 올리면 수익화 심사에서 떨어져요." },
        { t: "다른 플랫폼 팔로워가 있다면 Creator Fast Track 확인", how: "다른 플랫폼에서 활동한 크리에이터를 빠르게 수익화해 주는 메타 프로그램이에요.", link: { label: "Creator Fast Track(메타 발표)", url: "https://about.fb.com/news/2026/03/creator-fast-track-grow-your-audience-earn-money-on-facebook/" } }
      ] },
      { title: "자격 확인", steps: [
        { t: "프로페셔널 대시보드 → 수익화 탭 확인", how: "내 계정이 쓸 수 있는 도구와 남은 조건이 나와요." },
        { t: "콘텐츠 수익화 관심 등록(초대제)", how: "수익화 → 콘텐츠 수익화 → 관심 등록 양식 제출.", link: { label: "Meta for Creators", url: "https://www.facebook.com/creators" } }
      ] },
      { title: "도구 켜기", steps: [
        { t: "스타(Stars) 켜기", how: "라이브·릴스에서 팬이 보내는 스타가 수익이 돼요." },
        { t: "브랜드 협업에 '유료 파트너십' 표시", how: "대가성 표시는 법적 의무예요." }
      ] },
      { title: "첫 수익", steps: [
        { t: "지급 계정 설정", how: "프로페셔널 대시보드 → 수익화 → 지급 설정." },
        { t: "첫 정산 확인", how: "해외 지급은 종합소득세 신고를 직접 해야 해요." }
      ] }
    ]
  }
];
