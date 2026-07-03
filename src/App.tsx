/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  Plus,
  Printer,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  ImagePlus,
  X,
  Pencil,
  Check,
} from "lucide-react";
import { LabelEntry, ExpandedLabel } from "./types";
import { LabelPage } from "./components/LabelPage";

export default function App() {
  const [entries, setEntries] = useState<LabelEntry[]>([]);

  // States for the form
  const [text, setText] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [fontSize, setFontSize] = useState(14);
  const [bold, setBold] = useState(false);
  const [align, setAlign] = useState<"left" | "center" | "right">("left");
  const [image, setImage] = useState<string | null>(null);

  const [shoeSize, setShoeSize] = useState("");
  const [shoeSizeFontSize, setShoeSizeFontSize] = useState(40);
  const [shoeSizeAlign, setShoeSizeAlign] = useState<
    "left" | "center" | "right"
  >("right");

  const [editingId, setEditingId] = useState<string | null>(null);

  // PWA states and hooks for custom install prompt
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Listen for the beforeinstallprompt event (Android / Chrome / Desktop)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Detect if device is iOS (Safari doesn't support beforeinstallprompt)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(userAgent);
    const isStandalone = ("standalone" in window.navigator) && ((window.navigator as any).standalone);

    if (ios && !isStandalone) {
      setIsIOS(true);
      // Show the banner with delay for iOS instructions
      const timer = setTimeout(() => {
        setShowInstallBanner(true);
      }, 2000);
      return () => clearTimeout(timer);
    }

    // Hide install banner if already in standalone display mode
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setShowInstallBanner(false);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA Installation Choice: ${outcome}`);
    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  const expandedLabels = useMemo(() => {
    const labels: ExpandedLabel[] = [];
    entries.forEach((entry, entryIndex) => {
      for (let i = 0; i < entry.quantity; i++) {
        labels.push({
          id: `${entry.id}-${i}`,
          text: entry.text,
          fontSize: entry.fontSize,
          bold: entry.bold,
          align: entry.align,
          image: entry.image,
          shoeSize: entry.shoeSize,
          shoeSizeFontSize: entry.shoeSizeFontSize,
          shoeSizeAlign: entry.shoeSizeAlign,
          entryIndex,
        });
      }
    });
    return labels;
  }, [entries]);

  const totalLabels = expandedLabels.length;
  const labelsRemainingOnLastPage =
    totalLabels % 30 === 0 && totalLabels > 0 ? 0 : 30 - (totalLabels % 30);

  const pages = useMemo(() => {
    const p: ExpandedLabel[][] = [];
    for (let i = 0; i < expandedLabels.length; i += 30) {
      p.push(expandedLabels.slice(i, i + 30));
    }
    return p;
  }, [expandedLabels]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if ((!text.trim() && !image && !shoeSize.trim()) || quantity < 1) return;

    if (editingId) {
      setEntries(
        entries.map((entry) =>
          entry.id === editingId
            ? {
                ...entry,
                text,
                quantity,
                fontSize,
                bold,
                align,
                image: image || undefined,
                shoeSize: shoeSize || undefined,
                shoeSizeFontSize,
                shoeSizeAlign,
              }
            : entry,
        ),
      );
      setEditingId(null);
    } else {
      const newEntry: LabelEntry = {
        id:
          Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
        text,
        quantity,
        fontSize,
        bold,
        align,
        image: image || undefined,
        shoeSize: shoeSize || undefined,
        shoeSizeFontSize,
        shoeSizeAlign,
      };

      setEntries([...entries, newEntry]);
    }
  };

  const startEdit = (entry: LabelEntry) => {
    setText(entry.text);
    setQuantity(entry.quantity);
    setFontSize(entry.fontSize);
    setBold(entry.bold);
    setAlign(entry.align);
    setImage(entry.image || null);
    setShoeSize(entry.shoeSize || "");
    setShoeSizeFontSize(entry.shoeSizeFontSize || 40);
    setShoeSizeAlign(entry.shoeSizeAlign || "right");
    setEditingId(entry.id);
  };

  const cancelEdit = () => {
    setText("");
    setQuantity(1);
    setFontSize(14);
    setBold(false);
    setAlign("left");
    setImage(null);
    setShoeSize("");
    setShoeSizeFontSize(40);
    setShoeSizeAlign("right");
    setEditingId(null);
  };

  const removeEntry = (id: string) => {
    setEntries(entries.filter((e) => e.id !== id));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handlePrint = () => {
    try {
      if (window !== window.top) {
        // Tenta abrir a página atual em uma nova aba automaticamente
        const newWindow = window.open(window.location.href, "_blank");
        if (!newWindow) {
          // Se o bloqueador de pop-ups bloqueou, mostramos uma mensagem com o ícone para ele procurar
          alert(
            "O navegador bloqueou a abertura automática.\n\nPara imprimir, clique no ícone que parece um quadrado com uma setinha saindo ( ↗️ ) na barra superior preta desta janela de simulação.",
          );
        }
      } else {
        window.print();
      }
    } catch (e) {
      alert("A impressão foi bloqueada pelo navegador.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      {/* HEADER - No Print */}
      <header className="bg-slate-800 text-white px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print sticky top-0 z-10 shadow-md">
        <div className="flex items-center gap-3">
          <img src="/pwa-icon.svg" alt="Logo GET" className="w-10 h-10 sm:w-11 sm:h-11 object-contain rounded-xl shadow-md bg-slate-900/30 p-0.5" />
          <div>
            <h1 className="text-lg sm:text-xl font-bold">Impressão de Etiquetas Colacril</h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Padrão Carta (Carta/Letter) • 66,7 x 25,4 mm
            </p>
          </div>
        </div>
        <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
          <button
            onClick={() => {
              setEntries([]);
              cancelEdit();
            }}
            className="flex-1 sm:flex-none text-center px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors cursor-pointer"
            disabled={entries.length === 0}
          >
            Limpar Folhas
          </button>
          <button
            onClick={handlePrint}
            disabled={entries.length === 0}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 disabled:text-slate-400 rounded-md transition-colors shadow-sm cursor-pointer"
          >
            <Printer size={16} />
            Imprimir
          </button>
        </div>
      </header>

      <main className="flex flex-col lg:flex-row min-h-[calc(100vh-73px)] lg:h-[calc(100vh-73px)] overflow-x-hidden">
        {/* SIDEBAR / CONTROLS - No Print */}
        <aside className="w-full lg:w-96 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 p-4 sm:p-6 overflow-y-visible lg:overflow-y-auto no-print shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-0 flex-shrink-0">
          <div className="mb-8 bg-white p-5 rounded-xl shadow-sm border-2 border-slate-200">
            <h2 className="text-xl font-bold mb-4 text-slate-900 flex items-center gap-2">
              {editingId ? "Editar Etiqueta" : "Nova Etiqueta"}
            </h2>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-bold text-slate-900">
                    Texto da Etiqueta
                  </label>
                  <span
                    className={`text-xs ${text.split("\n").length >= 4 ? "text-red-500 font-bold" : "text-slate-500 font-medium"}`}
                  >
                    {text ? text.split("\n").length : 0}/4 linhas
                  </span>
                </div>
                <textarea
                  value={text}
                  onChange={(e) => {
                    const newValue = e.target.value;
                    if (newValue.split("\n").length <= 4) {
                      setText(newValue);
                    }
                  }}
                  className="w-full border-2 border-slate-300 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-shadow bg-white font-medium"
                  rows={4}
                  placeholder={"Ex:\nProduto Premium\nLote: 123"}
                />
              </div>

              <div className="mt-4">
                <label className="block text-sm font-bold text-slate-900 mb-2">
                  Imagem (Opcional)
                </label>
                {image ? (
                  <div className="relative inline-block border-2 border-slate-300 rounded-md p-1.5 bg-slate-50 shadow-sm">
                    <img
                      src={image}
                      alt="Preview"
                      className="h-12 w-auto object-contain rounded"
                    />
                    <button
                      onClick={() => setImage(null)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer flex items-center justify-center gap-2 w-full px-4 py-4 border-2 border-dashed border-blue-400 rounded-md text-sm font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 hover:border-blue-500 transition-all shadow-sm"
                    >
                      <ImagePlus size={18} />
                      Escolher foto do produto
                    </label>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Número do Calçado (Opcional)
                </label>
                <div className="space-y-2">
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <select
                        value={shoeSize}
                        onChange={(e) => setShoeSize(e.target.value)}
                        className="w-full border border-slate-300 rounded p-1.5 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-bold text-slate-800"
                      >
                        <option value="">Sem Número</option>
                        {Array.from({ length: 17 }, (_, i) => 30 + i).map(
                          (num) => (
                            <option key={num} value={num.toString()}>
                              {num}
                            </option>
                          ),
                        )}
                      </select>
                      <span className="block text-[10px] text-slate-500 mt-0.5 text-center px-1">
                        (tamanhos)
                      </span>
                    </div>
                    <div className="w-16">
                       <input
                        type="number"
                        value={shoeSizeFontSize}
                        onChange={(e) =>
                          setShoeSizeFontSize(Number(e.target.value))
                        }
                        min={10}
                        max={100}
                        title="Tamanho da Fonte do Número"
                        className="w-full border border-slate-300 rounded p-1.5 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-bold text-slate-800 text-center"
                        placeholder="Fonte"
                      />
                      <span className="block text-[10px] text-slate-500 mt-0.5 text-center px-1">
                        (fonte)
                      </span>
                    </div>
                  </div>

                  {shoeSize && (
                    <div className="flex items-center gap-1 bg-white p-1 rounded border border-slate-200">
                      <button
                        onClick={() => setShoeSizeAlign("left")}
                        className={`p-1 rounded flex-1 flex justify-center transition-colors ${shoeSizeAlign === "left" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                        title="Alinhar Número à Esquerda"
                      >
                        <AlignLeft size={14} />
                      </button>
                      <button
                        onClick={() => setShoeSizeAlign("center")}
                        className={`p-1 rounded flex-1 flex justify-center transition-colors ${shoeSizeAlign === "center" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                        title="Centralizar Número"
                      >
                        <AlignCenter size={14} />
                      </button>
                      <button
                        onClick={() => setShoeSizeAlign("right")}
                        className={`p-1 rounded flex-1 flex justify-center transition-colors ${shoeSizeAlign === "right" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                        title="Alinhar Número à Direita"
                      >
                        <AlignRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Fonte (px)
                    </label>
                    <input
                      type="number"
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      min={6}
                      max={48}
                      className="w-full border border-slate-300 rounded p-1.5 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-bold text-slate-800"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Quantidade
                    </label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                      }
                      min={1}
                      className="w-full border border-slate-300 rounded p-1.5 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-2">
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Estilo
                </label>
                <div className="flex items-center gap-1 bg-white p-1 rounded border border-slate-200">
                  <button
                    onClick={() => setBold(!bold)}
                    className={`p-1 rounded flex-1 flex justify-center transition-colors ${bold ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                    title="Negrito"
                  >
                    <Bold size={14} />
                  </button>
                  <div className="h-4 w-px bg-slate-200"></div>
                  <button
                    onClick={() => setAlign("left")}
                    className={`p-1 rounded flex-1 flex justify-center transition-colors ${align === "left" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                    title="Alinhar à Esquerda"
                  >
                    <AlignLeft size={14} />
                  </button>
                  <button
                    onClick={() => setAlign("center")}
                    className={`p-1 rounded flex-1 flex justify-center transition-colors ${align === "center" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                    title="Centralizar"
                  >
                    <AlignCenter size={14} />
                  </button>
                  <button
                    onClick={() => setAlign("right")}
                    className={`p-1 rounded flex-1 flex justify-center transition-colors ${align === "right" ? "bg-slate-800 text-white shadow-sm" : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"}`}
                    title="Alinhar à Direita"
                  >
                    <AlignRight size={14} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2 mt-6 pt-4 border-t border-slate-200">
                <button
                  onClick={handleSave}
                  disabled={
                    (!text.trim() && !image && !shoeSize) || quantity < 1
                  }
                  className={`w-full flex items-center justify-center gap-2 text-white py-2.5 rounded-md font-medium transition-colors disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed ${editingId ? "bg-blue-600 hover:bg-blue-700 shadow-sm" : "bg-sky-500 hover:bg-sky-600 shadow-sm"}`}
                >
                  {editingId ? <Check size={18} /> : <Plus size={18} />}
                  {editingId ? "Salvar Alterações" : "Adicionar Etiquetas"}
                </button>
                {editingId && (
                  <button
                    onClick={cancelEdit}
                    className="w-full flex items-center justify-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 py-2.5 rounded-md font-medium transition-colors"
                  >
                    <X size={18} />
                    Cancelar Edição
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4 px-1">
              <h2 className="text-lg font-semibold text-slate-800">
                Itens Adicionados
              </h2>
              <span className="text-xs bg-indigo-100 text-indigo-800 px-2.5 py-1 rounded-full font-medium shadow-sm">
                {totalLabels} etiquetas
              </span>
            </div>

            {entries.length === 0 ? (
              <p className="text-sm text-slate-500 italic text-center py-8 bg-slate-100 rounded-xl border border-dashed border-slate-300">
                Nenhuma etiqueta adicionada.
              </p>
            ) : (
              <ul className="space-y-3">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    className={`bg-white border shadow-sm rounded-xl p-3 flex justify-between items-start group transition-all ${editingId === entry.id ? "border-blue-500 ring-2 ring-blue-100 shadow-md" : "border-slate-200 hover:border-blue-300 hover:shadow-md"}`}
                  >
                    {entry.image && (
                      <div className="mr-3 flex-shrink-0">
                        <img
                          src={entry.image}
                          alt=""
                          className="h-10 w-10 object-contain rounded bg-white border border-slate-200 p-0.5"
                        />
                      </div>
                    )}
                    <div className="pr-2 flex-1 overflow-hidden">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {entry.text.split("\n")[0] ||
                          (entry.shoeSize
                            ? `Nº ${entry.shoeSize}`
                            : "(Apenas Imagem)")}
                        {entry.text.includes("\n") ? "..." : ""}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 flex flex-wrap gap-2">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                          Qtd: {entry.quantity}
                        </span>
                        {entry.text && (
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                            Fonte: {entry.fontSize}px
                          </span>
                        )}
                        {entry.shoeSize && (
                          <span className="bg-blue-100 px-1.5 py-0.5 rounded text-blue-700 font-bold">
                            Nº {entry.shoeSize}
                          </span>
                        )}
                      </p>
                    </div>
                    <div
                      className={`flex flex-col sm:flex-row gap-2 transition-opacity ${editingId === entry.id ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"}`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(entry);
                        }}
                        className={`p-2 rounded transition-colors flex items-center justify-center ${editingId === entry.id ? "bg-blue-600 text-white" : "text-blue-600 bg-blue-50 hover:bg-blue-100"}`}
                        title="Editar"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeEntry(entry.id);
                        }}
                        className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded transition-colors flex items-center justify-center cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-md text-sm text-blue-800 shadow-sm">
            <strong>Dica de Impressão:</strong>
            <br />
            Na janela de impressão, certifique-se de que o{" "}
            <strong>tamanho do papel é Carta (Letter)</strong> e a{" "}
            <strong>escala/zoom está em 100%</strong> (ou "Tamanho Real" /
            "Tamanho Padrão").
          </div>
        </aside>

        {/* PREVIEW AREA */}
        <div className="flex-1 bg-slate-200 p-4 sm:p-8 relative print:p-0 print:bg-white overflow-y-visible lg:overflow-y-auto shadow-inner">
          <div className="no-print mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 max-w-[21.59cm] mx-auto">
            <h2 className="text-base sm:text-lg font-semibold text-slate-700 drop-shadow-sm">
              Pré-visualização da Folha
            </h2>
            {totalLabels > 0 && (
              <span className="text-xs sm:text-sm text-slate-600 bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-200 font-medium self-start sm:self-auto">
                Folhas estimadas:{" "}
                <span className="text-slate-900 font-bold">{pages.length}</span>
                <span className="text-slate-400 ml-2 font-normal">
                  ({labelsRemainingOnLastPage} vazias na última)
                </span>
              </span>
            )}
          </div>

          <div className="print-area flex flex-col items-center gap-8">
            {pages.length === 0 ? (
              <div
                className="bg-white shadow-md flex items-center justify-center pointer-events-none no-print border border-slate-300 border-dashed rounded-sm w-full max-w-[21.59cm] aspect-[21.59/27.94] p-4"
              >
                <div className="text-center text-slate-400 bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 max-w-sm">
                  <p className="text-lg sm:text-xl font-medium mb-2 text-slate-500">
                    Folha Vazia
                  </p>
                  <p className="text-xs sm:text-sm">
                    Adicione etiquetas no painel lateral para visualizar.
                  </p>
                </div>
              </div>
            ) : (
              pages.map((pageLabels, index) => (
                <LabelPage
                  key={`page-${index}`}
                  labels={pageLabels}
                  pageNumber={index + 1}
                />
              ))
            )}
          </div>
        </div>
      </main>

      {/* FLOATING PWA INSTALLATION BANNER */}
      {showInstallBanner && (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50 flex flex-col gap-3 animate-fade-in no-print">
          <div className="flex items-start justify-between">
            <div className="flex gap-3">
              <div className="w-12 h-12 bg-slate-900 rounded-xl flex-shrink-0 flex items-center justify-center shadow-md p-1">
                <img src="/pwa-icon.svg" alt="App Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Instalar Aplicativo</h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                  Crie e imprima suas etiquetas Colacril com muito mais rapidez e acesso offline!
                </p>
              </div>
            </div>
            <button 
              onClick={() => setShowInstallBanner(false)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
          
          {isIOS ? (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[11px] sm:text-xs text-slate-600 leading-relaxed flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <span>Como instalar no iOS / Safari:</span>
              </div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Toque no botão de <strong>Compartilhar</strong> (ícone de quadrado com seta para cima <span className="inline-block px-1.5 py-0.5 border rounded bg-white text-blue-600 font-bold">↑</span>) na barra do Safari.</li>
                <li>Role a lista de opções e toque em <strong>Adicionar à Tela de Início</strong>.</li>
                <li>Confirme clicando em <strong>Adicionar</strong> no canto superior direito. Pronto!</li>
              </ol>
            </div>
          ) : (
            <div className="flex gap-2 mt-1">
              <button
                onClick={() => setShowInstallBanner(false)}
                className="flex-1 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Agora Não
              </button>
              <button
                onClick={handleInstallClick}
                className="flex-1 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus size={14} />
                Instalar Agora
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
