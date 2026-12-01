import { useState } from "react";
import { WARNA_COVER, coverSrc } from "../utils/format";

// Blok warna + judul sebagai cadangan; kalau gambar gagal dimuat, gambar disembunyikan.
export default function BookCover({ book, className = "", onClick, children }) {
  const [gagal, setGagal] = useState(false);

  return (
    <div
      onClick={onClick}
      className={`relative aspect-[3/5] ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={{ background: WARNA_COVER[book.id % 4] }}
    >
      <p className="absolute bottom-4 left-4 right-4 text-lg text-[#E9D8A6]">{book.judul}</p>
      {book.cover_img && !gagal && (
        <img
          src={coverSrc(book.cover_img)}
          alt={book.judul}
          onError={() => setGagal(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {children}
    </div>
  );
}
