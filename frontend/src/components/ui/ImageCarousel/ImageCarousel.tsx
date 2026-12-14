"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import styles from "./ImageCarousel.module.scss";

type CarouselImage = {
  id: number;
  url: string;
};

type ImageCarouselProps = {
  images: CarouselImage[];
};

// 마우스로 드래그 중인 상태 (터치는 브라우저 기본 스크롤을 쓰므로 기록하지 않음)
type DragState = {
  startX: number;
  startScrollLeft: number;
};

/**
 * 기능적 설명: 사진을 한 장씩 보여주고, 좌우로 드래그해 넘겨 볼 수 있는 사진 넘김 컴포넌트.
 * 사진이 여러 장이면 아래에 사진 개수만큼 동그란 표시가 나타나 지금 몇 번째 사진인지 보여준다.
 * 코드적 해석: 사진을 가로로 나열한 목록을 스크롤 가능하게 두고, 스크롤바는 숨기며 한 장 단위로 멈추게(scroll-snap) 한다.
 * 터치는 브라우저의 기본 스크롤을 그대로 쓰고, 마우스는 누른 채 움직인 거리만큼 목록을 직접 밀어 준다. 마우스를 떼면 가장 가까운 사진으로 맞춘다.
 * 스크롤할 때마다 "스크롤 위치 ÷ 사진 너비"를 반올림해 현재 사진 번호를 구하고, 그 번호의 표시를 강조한다. 표시를 누르면 그 사진으로 이동한다.
 *
 * @param props.images 보여줄 사진 목록 (id, url)
 */
export default function ImageCarousel({ images }: ImageCarouselProps) {
  const t = useTranslations("common.carousel");
  const listRef = useRef<HTMLUListElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  /** 지정한 번호의 사진이 보이도록 목록을 부드럽게 이동한다. */
  const scrollToIndex = (index: number) => {
    const list = listRef.current;
    if (!list) return;
    list.scrollTo({ left: index * list.clientWidth, behavior: "smooth" });
  };

  /** 스크롤 위치로 현재 사진 번호를 갱신한다. */
  const handleScroll = () => {
    const list = listRef.current;
    if (!list || list.clientWidth === 0) return;
    setCurrentIndex(Math.round(list.scrollLeft / list.clientWidth));
  };

  /** 마우스 왼쪽 버튼을 누르면 드래그를 시작한다. */
  const handlePointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    if (event.pointerType !== "mouse" || event.button !== 0 || !list) return;
    dragRef.current = { startX: event.clientX, startScrollLeft: list.scrollLeft };
    list.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  /** 드래그 중이면 움직인 거리만큼 목록을 반대 방향으로 민다. */
  const handlePointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const list = listRef.current;
    const drag = dragRef.current;
    if (!list || !drag) return;
    list.scrollLeft = drag.startScrollLeft - (event.clientX - drag.startX);
  };

  /** 마우스를 떼면 드래그를 끝내고 가장 가까운 사진으로 맞춘다. */
  const handlePointerEnd = () => {
    const list = listRef.current;
    if (!dragRef.current || !list) return;
    dragRef.current = null;
    setIsDragging(false);
    scrollToIndex(Math.round(list.scrollLeft / list.clientWidth));
  };

  return (
    <div className={styles.carousel}>
      <ul
        ref={listRef}
        className={`${styles.list} ${isDragging ? styles.dragging : ""}`}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        {images.map((image) => (
          <li key={image.id}>
            {/* 서버가 이미 WebP로 변환했고, 파일 주소의 호스트가 환경마다 달라 next/image를 쓰지 않음 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt="" draggable={false} />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <div className={styles.dots}>
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              className={`${styles.dot} ${index === currentIndex ? styles.active : ""}`}
              aria-label={t("goTo", { index: index + 1, total: images.length })}
              aria-current={index === currentIndex}
              onClick={() => scrollToIndex(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
