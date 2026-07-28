import { ImageProcessor, type ProcessorContext } from './types'
import { createCanvas, loadImage } from '~/utils/canvas'

type SignaturePosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'center'

/**
 * 签名图片覆盖处理器
 * 将用户导入的 PNG 签名图片叠加到照片上
 */
export class SignatureOverlayProcessor extends ImageProcessor {
  name = 'signature_overlay'
  category = 'filter' as const

  async process(ctx: ProcessorContext): Promise<ProcessorContext> {
    const config = ctx.config

    // 没有 signatureImage 时跳过
    const signatureUrl = config.signatureImage
    if (!signatureUrl) {
      console.warn('[SignatureOverlayProcessor] No signature image provided')
      return ctx
    }

    const baseCanvas = ctx.buffer[ctx.buffer.length - 1] || ctx.buffer[0]
    if (!baseCanvas) {
      console.warn('[SignatureOverlayProcessor] Missing source canvas')
      return ctx
    }

    const width = baseCanvas.width
    const height = baseCanvas.height
    const reference = Math.min(width, height)

    // 解析配置
    const position = this.resolvePosition(config.signaturePosition)
    const sizeRatio = this.clamp(Number(config.signatureSize ?? 0.15), 0.02, 0.6)
    const opacity = this.clamp(Number(config.signatureOpacity ?? 1.0), 0, 1)
    const margin = this.resolveSize(config.signatureMargin, reference, 0.03)
    const rotation = Number(config.signatureRotation ?? 0)

    // 加载签名图片
    let signatureImg: HTMLImageElement
    try {
      signatureImg = await loadImage(signatureUrl)
    } catch (error) {
      console.error('[SignatureOverlayProcessor] Failed to load signature image:', error)
      return ctx
    }

    // 计算签名尺寸（基于图片宽度，保持宽高比）
    const maxWidth = width * sizeRatio
    const aspectRatio = signatureImg.width / signatureImg.height
    let drawWidth = maxWidth
    let drawHeight = drawWidth / aspectRatio

    // 如果高度超过限制，按高度缩放
    const maxHeight = height * 0.3
    if (drawHeight > maxHeight) {
      drawHeight = maxHeight
      drawWidth = drawHeight * aspectRatio
    }

    // 计算位置
    const placement = this.calculatePlacement(width, height, drawWidth, drawHeight, margin, position)

    // 创建输出 canvas
    const outputCanvas = createCanvas(width, height)
    const outputCtx = outputCanvas.getContext('2d')!

    // 绘制原图
    outputCtx.drawImage(baseCanvas, 0, 0)

    // 绘制签名
    outputCtx.save()
    outputCtx.globalAlpha = opacity

    if (rotation !== 0) {
      // 围绕签名中心旋转
      const centerX = placement.x + drawWidth / 2
      const centerY = placement.y + drawHeight / 2
      outputCtx.translate(centerX, centerY)
      outputCtx.rotate((rotation * Math.PI) / 180)
      outputCtx.translate(-centerX, -centerY)
    }

    outputCtx.drawImage(signatureImg, placement.x, placement.y, drawWidth, drawHeight)
    outputCtx.restore()

    ctx.buffer.push(outputCanvas)
    return ctx
  }

  private resolvePosition(position: unknown): SignaturePosition {
    const positions: SignaturePosition[] = [
      'bottom-right', 'bottom-left', 'bottom-center',
      'top-right', 'top-left', 'top-center',
      'center'
    ]
    if (positions.includes(position as SignaturePosition)) {
      return position as SignaturePosition
    }
    return 'bottom-right'
  }

  private calculatePlacement(
    canvasWidth: number,
    canvasHeight: number,
    sigWidth: number,
    sigHeight: number,
    margin: number,
    position: SignaturePosition
  ): { x: number; y: number } {
    switch (position) {
      case 'top-left':
        return { x: margin, y: margin }
      case 'top-center':
        return { x: (canvasWidth - sigWidth) / 2, y: margin }
      case 'top-right':
        return { x: canvasWidth - sigWidth - margin, y: margin }
      case 'center':
        return {
          x: (canvasWidth - sigWidth) / 2,
          y: (canvasHeight - sigHeight) / 2
        }
      case 'bottom-left':
        return { x: margin, y: canvasHeight - sigHeight - margin }
      case 'bottom-center':
        return {
          x: (canvasWidth - sigWidth) / 2,
          y: canvasHeight - sigHeight - margin
        }
      case 'bottom-right':
      default:
        return {
          x: canvasWidth - sigWidth - margin,
          y: canvasHeight - sigHeight - margin
        }
    }
  }

  private resolveSize(value: unknown, reference: number, fallbackRatio: number): number {
    const numericValue = Number(value)
    const safeValue = Number.isFinite(numericValue) ? numericValue : fallbackRatio
    if (safeValue > 0 && safeValue <= 1) {
      return safeValue * reference
    }
    return Math.max(0, safeValue)
  }

  private clamp(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) return min
    return Math.min(Math.max(value, min), max)
  }
}
