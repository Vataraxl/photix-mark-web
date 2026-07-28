/**
 * Logo 映射工具
 * 根据相机品牌自动选择对应的 logo
 */

import { asset } from './asset'

/**
 * 品牌到 logo 文件的映射
 */
const BRAND_LOGO_MAP: Record<string, string> = {
  'NIKON': asset('/logos/nikon.png'),
  'NIKON CORPORATION': asset('/logos/nikon.png'),
  'CANON': asset('/logos/canon.png'),
  'Canon': asset('/logos/canon.png'),
  'SONY': asset('/logos/sony.png'),
  'Sony': asset('/logos/sony.png'),
  'FUJIFILM': asset('/logos/fujifilm.png'),
  'FUJI': asset('/logos/fujifilm.png'),
  'OLYMPUS': asset('/logos/olympus_white_gold.png'),
  'OLYMPUS CORPORATION': asset('/logos/olympus_white_gold.png'),
  'PANASONIC': asset('/logos/panasonic.png'),
  'Panasonic': asset('/logos/panasonic.png'),
  'LEICA': asset('/logos/leica_logo.png'),
  'Leica': asset('/logos/leica_logo.png'),
  'PENTAX': asset('/logos/pentax.png'),
  'RICOH': asset('/logos/ricoh.png'),
  'HASSELBLAD': asset('/logos/hasselblad.png'),
  'DJI': asset('/logos/DJI.png'),
  'APPLE': asset('/logos/apple.png'),
  'Apple': asset('/logos/apple.png'),
  'HUAWEI': asset('/logos/xmage.png'),
  'Xiaomi': asset('/logos/leica_logo.png'),
}

/**
 * 根据相机品牌获取 logo 路径
 * @param make 相机制造商 (EXIF Make 字段)
 * @returns logo 文件路径
 */
export function getLogoPath(make: string | undefined): string {
  if (!make) {
    return asset('/logos/default.png')
  }

  // 尝试直接匹配
  if (BRAND_LOGO_MAP[make]) {
    return BRAND_LOGO_MAP[make]
  }

  // 尝试部分匹配（处理 "NIKON CORPORATION" 这种情况）
  const makeUpper = make.toUpperCase()
  for (const [brand, logoPath] of Object.entries(BRAND_LOGO_MAP)) {
    if (makeUpper.includes(brand.toUpperCase())) {
      return logoPath
    }
  }

  // 默认 logo
  return asset('/logos/default.png')
}

/**
 * 从 EXIF 数据中提取 logo 路径
 * @param exif EXIF 数据对象
 * @returns logo 文件路径
 */
export function extractLogoFromExif(exif: Record<string, any>): string {
  return getLogoPath(exif.Make)
}
