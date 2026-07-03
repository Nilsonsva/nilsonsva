import React, { useState, useEffect, useRef } from 'react';
import { ExpandedLabel } from '../types';

interface LabelPageProps {
  labels: ExpandedLabel[];
  pageNumber: number;
}

export const LabelPage: React.FC<LabelPageProps> = ({ labels, pageNumber }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const parent = containerRef.current.parentElement;
      if (!parent) return;
      const parentWidth = parent.clientWidth;
      const targetWidth = 816; // A largura de 21.59cm em pixels (~96 DPI) é aprox 816px
      if (parentWidth < targetWidth + 16) {
        setScale((parentWidth - 16) / targetWidth);
      } else {
        setScale(1);
      }
    };

    updateScale();
    // Adiciona listener para recalcular o zoom dinamicamente ao redimensionar ou girar a tela
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Proporções exatas da folha Carta (Letter)
  const baseWidth = 816; // 21.59cm
  const baseHeight = 1056; // 27.94cm

  // Configurações exatas conforme especificações:
  // Papel: Carta (21.59cm x 27.94cm)
  // Colunas: 3
  // Linhas: 10
  // Margem superior: 1.27cm
  // Margem lateral: 0.48cm
  // Passo vertical: 2.54cm
  // Passo horizontal: 6.97cm
  // Altura da etiqueta: 2.54cm
  // Largura da etiqueta: 6.67cm

  return (
    <div
      ref={containerRef}
      className="relative print:static block overflow-hidden print:overflow-visible no-print:mb-8 print:!w-[21.59cm] print:!h-[27.94cm] print:!m-0"
      style={{
        width: scale === 1 ? '21.59cm' : `${baseWidth * scale}px`,
        height: scale === 1 ? '27.94cm' : `${baseHeight * scale}px`,
      }}
    >
      <div
        className="page-container relative bg-white shadow-lg print:shadow-none mb-8 print:mb-0 box-border overflow-hidden print:static print:transform-none print:!w-[21.59cm] print:!h-[27.94cm] print:!m-0"
        style={{
          width: '21.59cm',
          height: '27.94cm',
          pageBreakAfter: 'always',
          transform: scale === 1 ? 'none' : `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {labels.map((label, index) => {
          const row = Math.floor(index / 3);
          const col = index % 3;

          const top = 1.27 + row * 2.54;
          const left = 0.48 + col * 6.97;

          return (
            <div
              key={label.id}
              className="absolute box-border flex items-center justify-center p-1 overflow-hidden"
              style={{
                top: `${top}cm`,
                left: `${left}cm`,
                width: '6.67cm',
                height: '2.54cm',
                // Use light border in screen for preview, no border in print
              }}
            >
              <div className="absolute inset-0 border border-dashed border-gray-300 print:border-none pointer-events-none" />
              
              <div className="w-full h-full flex items-start justify-start gap-1.5 pt-1 pb-1 px-1 relative">
                <div className="flex w-full items-start justify-start gap-1.5 h-full z-0">
                  {label.image && (
                    <div className="h-full flex-shrink-0" style={{ maxWidth: '30%' }}>
                      <img src={label.image} alt="" className="w-full h-full object-contain object-top" />
                    </div>
                  )}
                  {label.text && (
                    <div
                      className={`flex-1 overflow-hidden break-words w-full h-full flex flex-col justify-start pt-0.5`}
                      style={{
                        fontFamily: "'Times New Roman', Times, serif",
                        fontSize: `${label.fontSize}px`,
                        fontWeight: label.bold ? 'bold' : 'normal',
                        textAlign: label.align,
                        lineHeight: '1.2',
                        whiteSpace: 'pre-wrap', // Handles manual new lines
                        maxHeight: '100%',
                      }}
                    >
                      <div className="line-clamp-4">
                        {label.text}
                      </div>
                    </div>
                  )}
                </div>
                {label.shoeSize && (
                  <div
                    className="absolute bottom-0 w-full left-0 px-1.5 pb-0.5 z-10 pointer-events-none"
                    style={{
                      display: 'flex',
                      justifyContent: label.shoeSizeAlign === 'left' ? 'flex-start' : label.shoeSizeAlign === 'right' ? 'flex-end' : 'center',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Times New Roman', Times, serif",
                        fontSize: `${label.shoeSizeFontSize}px`,
                        fontWeight: 'bold',
                        lineHeight: '0.8',
                        alignItems: 'center',
                        display: 'flex',
                      }}
                    >
                      {label.shoeSize}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        
        {/* Indicador de rodapé no preview (escondido na impressão) */}
        <div className="absolute bottom-2 right-2 text-xs text-gray-400 print:hidden">
          Página {pageNumber}
        </div>
      </div>
    </div>
  );
};
