import type { Point } from '../../types'

export interface Viewport {
  /** converte ponto do canvas (coordenadas lógicas) para coordenadas da área de impressão */
  toArea: (p: Point) => Point
  /** inverso; só existe em vistas lineares (permite desenhar alças) */
  fromArea?: (p: Point) => Point
  linear: boolean
  /** fator aproximado: px do canvas por unidade da área */
  scale: number
}
