"use client";
// D-363 : dernier filet (erreur dans la coquille elle-même) : message utile et bouton « Réessayer », sans détail technique ; jamais d'écran blanc.
export default function ErreurGlobale({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#FAF7F0", color: "#2A2622", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <main style={{ maxWidth: 480, padding: 24 }}>
          <h1 style={{ fontSize: 24 }}>Oups, un incident est survenu.</h1>
          <p>La page n’a pas pu s’afficher. Réessaie ; si cela continue, préviens la RH.</p>
          <button type="button" onClick={() => reset()} style={{ background: "#3F4C8C", color: "#fff", border: 0, borderRadius: 8, padding: "12px 20px", fontSize: 16, cursor: "pointer" }}>Réessayer</button>
        </main>
      </body>
    </html>
  );
}
