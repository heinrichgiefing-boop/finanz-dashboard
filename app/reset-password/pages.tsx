"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function ResetPasswordPage() {
  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function resetPassword() {
    if (password !== confirmPassword) {
      alert(
        "Die Passwörter stimmen nicht überein."
      );
      return;
    }

    try {
      setLoading(true);

      const { error } =
        await supabase.auth.updateUser({
          password,
        });

      if (error) {
        alert(error.message);
        return;
      }

      alert(
        "✅ Passwort erfolgreich geändert"
      );

      window.location.href = "/login";

    } catch (err) {

      console.error(err);

      alert(
        "Fehler beim Zurücksetzen des Passworts"
      );

    } finally {

      setLoading(false);

    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100">

      <div className="bg-white p-8 rounded-xl shadow w-full max-w-md">

        <h1 className="text-3xl font-bold mb-6">
          Passwort zurücksetzen
        </h1>

        <input
          type="password"
          placeholder="Neues Passwort"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          className="
            w-full
            border
            p-2
            mb-4
            rounded
          "
        />

        <input
          type="password"
          placeholder="Passwort wiederholen"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
          className="
            w-full
            border
            p-2
            mb-6
            rounded
          "
        />

        <button
          onClick={resetPassword}
          disabled={loading}
          className="
            w-full
            bg-green-600
            text-white
            py-2
            rounded
          "
        >
          {loading
            ? "Speichern..."
            : "Passwort speichern"}
        </button>

      </div>

    </main>
  );
}