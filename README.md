# 엔터교회 홈페이지

이 폴더 전체가 홈페이지입니다. GitHub에 올리고 Netlify로 연결하면,
`주소/admin` 에서 로그인해 주보·교회소식·사진을 직접 바꿀 수 있습니다.

## 처음 한 번만 하는 설정

### 1. GitHub에 올리기
1. github.com 에 가입합니다.
2. 오른쪽 위 `+` → `New repository` → 이름에 `enterchurch` 입력 → `Create repository`.
3. `uploading an existing file` 을 누르고, 이 폴더 안의 파일과 폴더를 **모두** 끌어다 놓은 뒤 `Commit changes`.

### 2. 관리자 설정 파일
`admin/config.yml` 에 저장소(`goodworks21/enterchurch`)가 이미 들어 있습니다. 저장소 이름을 바꾸면 이 값도 함께 바꾸세요.

### 3. Netlify에 연결하기
1. netlify.com 에 GitHub 계정으로 가입합니다.
2. `Add new site` → `Import an existing project` → `GitHub` → `enterchurch` 선택 → `Deploy`.
   (빌드 설정은 비워 두면 됩니다.)

### 4. 관리자 로그인 연결 (GitHub 로그인)
1. GitHub → 오른쪽 위 프로필 → `Settings` → 맨 아래 `Developer settings` → `OAuth Apps` → `New OAuth App`.
   - Application name: `엔터교회 관리자`
   - Homepage URL: `https://www.enterchurch.co.kr` (연결 전이면 Netlify 임시 주소)
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. 만들어지면 `Client ID` 를 복사하고, `Generate a new client secret` 을 눌러 비밀값도 복사합니다.
3. Netlify → 우리 사이트 → `Site configuration` → `Access & security` → `OAuth` → `Install provider` → `GitHub` 선택 후 두 값을 붙여 넣습니다.

### 5. 주소 연결
Netlify → `Domain management` → `Add a domain` → `enterchurch.co.kr` 입력 후 안내대로 도메인 업체의 DNS를 바꿉니다.

## 매주 사용하는 방법
1. `https://www.enterchurch.co.kr/admin` 접속 → 오른쪽 위 `로그인` (GitHub 로그인).
2. 홈페이지 모양 그대로 보면서 고칩니다.
   - **주보 · 교회소식**: 글자를 눌러 바로 수정, 사진 여러 장 추가, 순서 바꾸기, 삭제, `메인` 체크(최대 3개)
   - **엔터사역 현장**: 행사별로 사진 여러 장 (첫 사진이 대표 사진)
   - **사진 관리**: 각 페이지의 사진 바꾸기
3. 오른쪽 위 `게시` 를 누르면 1~2분 뒤 홈페이지에 반영됩니다.

예비용 관리자 화면(입력 칸 방식)은 `/admin/cms` 에 있습니다.
