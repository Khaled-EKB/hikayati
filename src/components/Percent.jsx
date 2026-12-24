/** Keeps the sign on the same side of the number in either language. */
export default function Percent({ value }) {
  return <bdi dir="ltr">{value}%</bdi>
}
