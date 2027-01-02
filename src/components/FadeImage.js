export default function FadeImage({
  className = "",
  onLoad,
  alt = "",
  ...props
}) {
  return (
    <img
      {...props}
      alt={alt}
      decoding={props.decoding || "async"}
      className={className}
      onLoad={onLoad}
    />
  );
}
