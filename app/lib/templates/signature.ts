import type { TemplateConfig } from './types'
import { asset } from '~/utils/asset'

/**
 * 签名水印模板
 * 在照片上叠加用户自定义的 PNG 签名图片
 */
export const signature: TemplateConfig = {
  id: 'signature',
  name: '签名水印',
  description: '导入你的签名图片，叠加到照片上',
  preview: asset('/demo/10_个性文字.jpg'),

  processors: [
    {
      processor_name: 'signature_overlay',
      signaturePosition: 'bottom-right',
      signatureSize: 0.15,
      signatureOpacity: 1.0,
      signatureMargin: 0.03,
      signatureRotation: 0
    }
  ],

  userOptions: {
    signature: {
      enabled: true,
      position: 'bottom-right',
      size: 0.15,
      opacity: 1.0,
      margin: 0.03,
      rotation: 0
    }
  }
}
