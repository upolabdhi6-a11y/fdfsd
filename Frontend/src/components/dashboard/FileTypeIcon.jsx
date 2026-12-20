const iconByType = {
  pdf: "/assets/file-types/pdf.png",
  doc: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/microsoft-word-2025-GQiDW2U9hf1mKNDHXPi1DT78fotT3N.jpg",
  docx: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/microsoft-word-2025-GQiDW2U9hf1mKNDHXPi1DT78fotT3N.jpg",
  txt: "/assets/file-types/txt.png",
};

export default function FileTypeIcon({ type }) {
  const extension = String(type || "").toLowerCase().replace(/^\./, "");
  const icon = iconByType[extension] || "/file-types/file.svg";

  return <img className="workspace-file-type-image" src={icon} alt="" aria-hidden="true" draggable="false" />;
}
