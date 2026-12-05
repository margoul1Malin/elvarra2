export default function JsonLd({ data }: { data: object }) {
    return (
      <script
        type="application/ld+json"
        // "<" échappé pour éviter toute fermeture prématurée de la balise <script>
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
      />
    );
  }