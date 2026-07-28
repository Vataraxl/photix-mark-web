/**
 * 获取静态资源路径（兼容 file:// 协议）
 * 开发环境返回绝对路径，生产构建返回相对路径
 */
const BASE = import.meta.env.BASE_URL || './'

export function asset(path: string): string {
  // path 应以 / 开头，如 '/logos/nikon.png'
  if (path.startsWith('/')) {
    return BASE + path.slice(1)
  }
  return BASE + path
}
