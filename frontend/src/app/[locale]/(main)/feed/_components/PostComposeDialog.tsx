"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import type { Post, PostImage, PostVisibility } from "@/api/posts";
import { useRouter } from "@/i18n/navigation";
import {
  MAX_CONTENT_LENGTH,
  MAX_IMAGE_COUNT,
  createPost,
  updatePost,
  validatePostInput,
  type PostFormError,
} from "../_services/postWrite";
import styles from "./PostComposeDialog.module.scss";

type PostComposeDialogProps = {
  // 수정할 게시글. 없으면 새 게시글을 작성한다.
  post?: Post;
  onClose: () => void;
  onSaved: () => void;
};

// 선택한 사진과 미리보기 주소
type SelectedImage = {
  file: File;
  previewUrl: string;
};

/**
 * 기능적 설명: 게시글(글, 사진 여러 장, 공개 범위)을 작성하거나 수정하는 모달 창.
 * 코드적 해석: 화면에 나타나면 모달로 열린다. post를 받으면 그 게시글의 글, 공개 범위, 기존 사진으로 채운 수정 모드가 되고,
 * 받지 않으면 빈 작성 모드가 된다. 사진을 고르면 미리보기를 보여주고, 기존 사진과 새 사진 모두 개별로 뺄 수 있다.
 * 글과 사진은 둘 다 또는 하나만 있어도 된다. 공개 범위는 전체 공개와 팔로워 공개 중에서 고른다.
 * 저장을 누르면 서버로 보내기 전에 남는 사진 개수까지 포함해 입력을 먼저 검사한다. 수정 모드에서는 빼낸 기존 사진의 번호와 새 사진을 함께 보낸다.
 * 성공하면 onSaved를 호출한 뒤 닫고, 비로그인이면 로그인 화면으로 이동하며, 실패하면 오류 문구를 표시한다.
 * 닫힐 때와 사진을 뺄 때 미리보기 주소를 해제해 메모리를 반납한다. 저장 중에는 Esc와 닫기로 닫히지 않는다.
 *
 * @param props.post 수정할 게시글 (없으면 새 글 작성)
 * @param props.onClose 창이 닫혔을 때 호출 (부모가 이 컴포넌트를 화면에서 제거)
 * @param props.onSaved 게시글이 작성 또는 수정되었을 때 호출
 */
export default function PostComposeDialog({ post, onClose, onSaved }: PostComposeDialogProps) {
  const t = useTranslations("feed.compose");
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isEdit = post !== undefined;
  const [content, setContent] = useState(post?.content ?? "");
  const [visibility, setVisibility] = useState<PostVisibility>(post?.visibility ?? "public");
  // 수정 모드에서 아직 남겨 둔 기존 사진 (빼면 저장할 때 삭제됨)
  const [keptImages, setKeptImages] = useState<PostImage[]>(post?.images ?? []);
  const [images, setImages] = useState<SelectedImage[]>([]);
  const [error, setError] = useState<PostFormError | null>(null);
  const [isPending, setIsPending] = useState(false);
  // 언마운트 시 남은 미리보기 주소를 해제하기 위해 최신 목록을 따로 보관
  const imagesRef = useRef<SelectedImage[]>([]);

  // 화면에 나타나면 모달로 연다.
  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  // 화면에서 사라질 때 아직 해제하지 않은 미리보기 주소를 모두 해제한다.
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.previewUrl));
    };
  }, []);

  /**
   * 기능적 설명: 선택한 사진 목록을 상태와 보관용 참조에 함께 반영한다.
   * 코드적 해석: 새 목록을 상태에 저장하면서 언마운트 정리용 참조도 같은 값으로 맞춘다.
   *
   * @param next 새 사진 목록
   */
  function updateImages(next: SelectedImage[]) {
    imagesRef.current = next;
    setImages(next);
  }

  /**
   * 기능적 설명: 사진을 고르면 기존 선택 뒤에 추가한다.
   * 코드적 해석: 선택한 파일마다 미리보기 주소를 만들어 목록에 이어 붙이고, 같은 파일을 다시 골라도 변경 이벤트가 발생하도록 입력값을 비운다.
   * 개수 상한 검사는 올리기 시점에 하므로, 넘으면 안내 문구가 표시된다.
   *
   * @param event 파일 입력 변경 이벤트
   */
  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    const added = files.map((file) => ({ file, previewUrl: URL.createObjectURL(file) }));
    updateImages([...imagesRef.current, ...added]);
    setError(null);
  }

  /**
   * 기능적 설명: 선택한 사진 하나를 목록에서 뺀다.
   * 코드적 해석: 해당 사진의 미리보기 주소를 해제하고 목록에서 제거한다.
   *
   * @param index 뺄 사진의 순번
   */
  function handleRemoveImage(index: number) {
    URL.revokeObjectURL(imagesRef.current[index].previewUrl);
    updateImages(imagesRef.current.filter((_, position) => position !== index));
    setError(null);
  }

  /**
   * 기능적 설명: 남겨 둔 기존 사진 하나를 목록에서 뺀다. 저장하면 서버에서 삭제된다.
   * 코드적 해석: 해당 사진을 남길 사진 목록에서 제거한다.
   *
   * @param imageId 뺄 기존 사진의 번호
   */
  function handleRemoveKeptImage(imageId: number) {
    setKeptImages((current) => current.filter((image) => image.id !== imageId));
    setError(null);
  }

  /**
   * 기능적 설명: 저장 버튼으로 게시글 작성 또는 수정을 요청한다.
   * 코드적 해석: 남는 사진 개수까지 포함해 입력을 먼저 검사하고, 문제가 있으면 요청 없이 오류를 표시한다.
   * 통과하면 수정 모드는 빼낸 기존 사진의 번호와 함께 수정을, 아니면 작성을 요청한다.
   * 비로그인이면 로그인 화면으로 이동하고, 성공이면 부모에 알린 뒤 창을 닫으며, 실패면 오류를 표시한다.
   *
   * @param event 폼 제출 이벤트
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const files = images.map((image) => image.file);
    const inputError = validatePostInput(content, keptImages.length, files);
    if (inputError) {
      setError(inputError);
      return;
    }

    setError(null);
    setIsPending(true);
    const result = post
      ? await updatePost(
          post.id,
          content,
          visibility,
          post.images.filter((image) => !keptImages.some((kept) => kept.id === image.id)).map((image) => image.id),
          files,
        )
      : await createPost(content, visibility, files);

    if (result.status === "anonymous") {
      router.replace("/");
      return;
    }

    if (result.status === "success") {
      onSaved();
      dialogRef.current?.close();
      return;
    }

    setError(result.error);
    setIsPending(false);
  }

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.confirm} ${styles.composeDialog}`}
      aria-labelledby="compose-dialog-title"
      onClose={onClose}
      // 올리는 중에는 Esc로 닫혀 결과를 놓치지 않도록 함
      onCancel={(event) => {
        if (isPending) event.preventDefault();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="compose-dialog-title" className={styles.dialogTitle}>{t(isEdit ? "editTitle" : "title")}</h2>

        <textarea
          className={styles.composeText}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={MAX_CONTENT_LENGTH}
          placeholder={t("contentPlaceholder")}
          aria-label={t("contentLabel")}
          rows={5}
        />

        {(keptImages.length > 0 || images.length > 0) && (
          <ul className={styles.composePreviews}>
            {keptImages.map((image) => (
              <li key={image.id} className={styles.composePreview}>
                {/* 서버가 이미 WebP로 변환했고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음 */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt="" />
                <button type="button" onClick={() => handleRemoveKeptImage(image.id)} aria-label={t("removeImage")}>
                  ×
                </button>
              </li>
            ))}
            {images.map((image, index) => (
              <li key={image.previewUrl} className={styles.composePreview}>
                {/* 브라우저 안의 임시 주소(blob:)라 next/image를 쓰지 않음 */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.previewUrl} alt="" />
                <button type="button" onClick={() => handleRemoveImage(index)} aria-label={t("removeImage")}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <button type="button" className={styles.composeAddImage} onClick={() => inputRef.current?.click()}>
          {t("addImages", { count: keptImages.length + images.length, max: MAX_IMAGE_COUNT })}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFilesChange}
          hidden
        />

        <fieldset className={styles.composeVisibility}>
          <legend>{t("visibility.label")}</legend>
          {(["public", "followers"] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="visibility"
                value={value}
                checked={visibility === value}
                onChange={() => setVisibility(value)}
              />
              {t(`visibility.${value}`)}
            </label>
          ))}
        </fieldset>

        {error && <p className={styles.dialogError} role="alert">{t(`errors.${error}`)}</p>}

        <div className={styles.confirmActions}>
          <button type="button" onClick={() => dialogRef.current?.close()} disabled={isPending}>{t("cancel")}</button>
          <button type="submit" className={styles.primary} disabled={isPending}>
            {isPending ? t("submitting") : t(isEdit ? "save" : "submit")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
