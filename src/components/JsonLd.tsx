/**
 * Renders one <script type="application/ld+json"> per schema node. Server
 * component — the serialized JSON is deterministic, so it hydrates without
 * warnings. Pass a single schema object or an array of them.
 */
export function JsonLd({ data }: { data: object | object[] }) {
  const nodes = Array.isArray(data) ? data : [data];
  return (
    <>
      {nodes.map((node, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }}
        />
      ))}
    </>
  );
}
