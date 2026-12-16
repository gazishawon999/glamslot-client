export default function Container({ as: Component = "div", className = "", children }) {
  return <Component className={`mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8 ${className}`.trim()}>{children}</Component>;
}
