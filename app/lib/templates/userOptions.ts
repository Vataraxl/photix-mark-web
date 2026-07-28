import type { TemplateConfig } from './types'

export function getTemplateDefaultConfig(template: TemplateConfig): Record<string, any> {
  const config: Record<string, any> = {}
  const opts = template.userOptions

  // 仅当模板定义了对应类别时才包含默认值，避免无关配置污染处理器管道
  if (opts.exifFields) {
    config.showBrand = opts.exifFields.showBrand ?? true
    config.showModel = opts.exifFields.showModel ?? true
    config.showLens = opts.exifFields.showLens ?? true
    config.showFocalLength = opts.exifFields.showFocalLength ?? true
    config.showAperture = opts.exifFields.showAperture ?? true
    config.showShutter = opts.exifFields.showShutter ?? true
    config.showISO = opts.exifFields.showISO ?? true
    config.showDateTime = opts.exifFields.showDateTime ?? true
  }

  if (opts.logo) {
    config.logoEnabled = opts.logo.enabled ?? true
    config.logoPosition = opts.logo.position ?? 'left'
  }

  if (opts.colors) {
    config.textColor = opts.colors.textColor ?? '#242424'
    config.secondaryTextColor = opts.colors.secondaryTextColor ?? '#666666'
  }

  if (opts.background) {
    config.backgroundColor = opts.background.backgroundColor ?? '#FFFFFF'
  }

  if (opts.layout) {
    config.padding = opts.layout.padding ?? 0.03
    config.imageMargin = opts.layout.imageMargin ?? 0.12
  }

  if (opts.border) {
    config.showBorder = opts.border.showBorder ?? true
    config.borderColor = opts.border.borderColor ?? '#E5E5E5'
    config.borderRadius = opts.border.borderRadius ?? 0.01
  }

  if (opts.shadow) {
    config.shadowEnabled = opts.shadow.shadowEnabled ?? true
    config.shadowColor = opts.shadow.shadowColor ?? 'rgba(0,0,0,0.15)'
    config.shadowRadius = opts.shadow.shadowRadius ?? 0.006
  }

  if (opts.blur) {
    config.blurRadius = opts.blur.blurRadius ?? 0.03
  }

  if (opts.personalText) {
    config.personalText = opts.personalText.text ?? 'photographed by leoon '.toUpperCase()
    config.textMargin = opts.personalText.margin ?? 0.04
    config.textFontSize = opts.personalText.fontSize ?? 0.045
    config.textOpacity = opts.personalText.opacity ?? 0.9
    config.textPosition = opts.personalText.position ?? 'bottom-center'
  }

  if (opts.signature) {
    config.signatureEnabled = opts.signature.enabled ?? false
    config.signaturePosition = opts.signature.position ?? 'bottom-right'
    config.signatureSize = opts.signature.size ?? 0.15
    config.signatureOpacity = opts.signature.opacity ?? 1.0
    config.signatureMargin = opts.signature.margin ?? 0.03
    config.signatureRotation = opts.signature.rotation ?? 0
  }

  return config
}
