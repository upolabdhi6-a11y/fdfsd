const iconByType = {
  pdf: "/assets/file-types/pdf.png",
  doc: "/assets/file-types/word.jpg",
  docx: "/assets/file-types/word.jpg",
  txt: "/assets/file-types/txt.png",
};

export default function FileTypeIcon({ type }) {
  const extension = String(type || "").toLowerCase().replace(/^\./, "");
  const icon = iconByType[extension] || "/file-types/file.svg";

  return <img className="workspace-file-type-image" src={icon} alt="" aria-hidden="true" draggable="false" />;
}
