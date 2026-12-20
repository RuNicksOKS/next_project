# Screen behavior

[Back to README](../../README_en.md)

## Profile photo
- Clicking the round image on your profile screen opens the "Edit" and "Delete" menu (on mobile it appears at the bottom of the screen and closes when you tap the dark background). Deleting asks for confirmation. With no photo, a faint person silhouette is shown and only "Edit" appears.
- The server crops the center to a square and saves it as WebP up to 512×512, without keeping extra data such as the shooting location. Photos over 50 million pixels (width × height) are rejected.
- The DB stores only the relative path, and files are saved in `backend/media/profile/`. DB backups do not include photos. Changing or deleting a photo also removes the old file. Deleting an account in the admin site leaves the file.
- Anyone who knows a photo's URL can view it without logging in.
- Django serves files only when `DEBUG=True`. The deployment environment (`prod`) stores them in S3-compatible storage (Supabase Storage) (see the [deployment document](DEPLOYMENT.md)). The `backend/media/` location above applies to development.
- Pillow was added, so existing environments need `docker-compose build backend-dev` followed by `docker-compose up -d backend-dev`.

## Nickname editing
- Clicking the pencil icon next to the nickname on your profile screen opens the editor. The same rules as sign-up apply: 2-20 letters, numbers or underscores (_), with single spaces between words (full-width spaces become normal spaces, and leading and trailing spaces are removed). On mobile, long nicknames are shortened with `…`.

## Navigation
- A successful login takes you to your profile screen, `/{locale}/profile`.
- "Continue as guest" on the login screen takes you to the board `/{locale}/feed` without an account. Guests can only view public posts, view other members' profiles and use AI Chat, and the menu shows "Log in" instead of "Profile". The guest state lasts one day.
- Opening your profile screen while logged out or as a guest redirects to the login screen, and opening the login screen while logged in redirects to your profile screen.
- Another member's profile is at `/{locale}/profile/{user code}` (nicknames can be duplicated, so the user code is used). A member number or a badly formed code gives 404. It can be viewed without logging in, and your own code redirects to `/{locale}/profile`.

## Board
- The board (`/{locale}/feed`) shows all members' public posts, your own posts and followers-only posts of members you follow, newest first, as cards. Guests see public posts only. It loads 12 at a time, and "Load more" loads the next ones.
- Clicking a card's author opens that member's profile, or your own profile for your post. With several photos, drag sideways (touch swipe or mouse drag) to browse them; dots matching the number of photos show the position instead of a scrollbar. The same photo slider (`ImageCarousel`) is used in the board's post view and the profile post detail.
- The `+` button at the top left opens the "New post" and "Manage my posts" menu (close it by clicking outside or pressing Esc). Guests do not have the `+` button. After a post is created, or edited or deleted in the management window, the board is reloaded from the start.
- The "Manage my posts" window shows all your posts regardless of audience, and clicking a post's thumbnail or summary opens a window showing it as it appears on the board. Each post can be edited ("Edit") or deleted ("Delete", with confirmation). In the edit window you can change the text and audience, remove existing photos or add new ones (up to 10 in total; photo order cannot be changed).
- The top of the board has no title text and shows the logo in the center. The logo on the authentication screens, the main menu (PC) and the board header uses the common component `components/ui/Logo`, and changes when you replace `frontend/public/images/logo.svg`.
- Opening it while logged out (guests excluded) redirects to the login screen.

## Posts and follows
- Upload text and photos (up to 10) with the `+` button on the board (no creating, editing or deleting on the profile screen). Text only, photos only or both are possible, and you choose the audience ("Everyone" / "Followers only").
- Clicking a cell in the post grid opens a detail window with all photos and the text. It loads 12 at a time, and "Load more" loads the next ones.
- The server converts photos to WebP with the longer side up to 1440px (keeping the ratio) and saves them in `backend/media/posts/`, without keeping extra data such as the shooting location. Anyone who knows a photo's URL can view it without logging in, so if the URL of a followers-only post's photo leaks, it can be viewed.
- You can follow or unfollow on another member's profile; following lets you see their followers-only posts.
- Clicking a post cell on a profile opens a detail window with all photos and the text; posts cannot be edited or deleted from the profile (use "Manage my posts" on the board).
- Removing a photo or deleting a post also deletes the photo files from storage. For posts that are not yours, the response is 404 so their existence is not revealed.
- A successful edit records the edit time (`edited_at`), even if the same values are saved, and edited posts show "Edited" under the date and time in the profile detail window, board cards and the post management window. Edit history (previous content) is not kept.
- The common menu on logged-in screens (`components/layout/MainNav`) is, in order, Board (`/{locale}/feed`), Shorts, AI Chat and Profile. It is shown at the bottom on mobile and on the left on tablet and PC.
- The Shorts menu is disabled because its page has not been built yet.
- AI Chat (`/{locale}/chat`) is a single conversation window for members and guests. Enter sends and Shift+Enter adds a new line. AI replies appear as they are generated and are rendered as Markdown (lists, code blocks and so on). If a reply fails partway, the part already received stays and an error is shown. Visitors who are neither are redirected to the login screen.
  - The conversation exists only on screen and is not saved on the server. It resets when you leave or refresh the page, and the whole current conversation is sent with each message (the server trims it to the latest 20 messages within 12,000 characters before sending it to the AI). A memory feature is planned.
  - Connection: frontend → Django (`POST /api/test/chat/`) → Tailscale → `mlx_lm.server` on the Mac mini (Qwen3-8B 4bit). The browser never connects to the AI server directly.
  - Error messages on screen: too many requests (429), previous reply still being written (409), too many users (503), other failures (502, connection errors and so on)
- The log out button is at the top right of your profile screen.
