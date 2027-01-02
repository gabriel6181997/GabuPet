import CoreImage
import Foundation
import Vision

enum DocumentCropper {
  // 紙らしいものが写っていないとき、信頼度は 0 に近くなる。迷うときは切らない
  private static let minConfidence: Float = 0.7
  // 紙の端の文字を切らないように、見つけた範囲を少しだけ広げる
  private static let margin: CGFloat = 1.01

  // シミュレーターの Vision は、どの写真でも「下の4分の1」を高い信頼度で返す。
  // 3辺が写真の端に付いているのに半分もない範囲は、紙の途中で切れているとみて使わない
  private static func isPlausible(_ corners: [CGPoint]) -> Bool {
    let edge: CGFloat = 0.03
    let xs = corners.map(\.x)
    let ys = corners.map(\.y)
    // 1辺の両はしの角がどちらも写真の端にあれば、その辺は端に付いている
    let isTouching: [Bool] = [
      xs.filter { $0 <= edge }.count >= 2,
      xs.filter { $0 >= 1 - edge }.count >= 2,
      ys.filter { $0 <= edge }.count >= 2,
      ys.filter { $0 >= 1 - edge }.count >= 2
    ]
    let touchingSides = isTouching.filter { $0 }.count

    let doubledArea = corners.indices.reduce(CGFloat(0)) { sum, index in
      let current = corners[index]
      let next = corners[(index + 1) % corners.count]

      return sum + current.x * next.y - next.x * current.y
    }

    return touchingSides < 3 || abs(doubledArea) / 2 >= 0.5
  }

  /// 紙を切り抜いて JPEG で保存する。見つからないときは保存せずに false を返す
  static func crop(source: URL, destination: URL) throws -> Bool {
    guard let image = CIImage(contentsOf: source, options: [.applyOrientationProperty: true]) else {
      return false
    }

    let request = VNDetectDocumentSegmentationRequest()
    try VNImageRequestHandler(ciImage: image).perform([request])

    guard let document = request.results?.first, document.confidence >= minConfidence else {
      return false
    }

    let corners = [document.topLeft, document.topRight, document.bottomRight, document.bottomLeft]

    guard isPlausible(corners) else {
      return false
    }

    let center = CGPoint(
      x: corners.map(\.x).reduce(0, +) / 4,
      y: corners.map(\.y).reduce(0, +) / 4
    )
    let vectors = corners.map { corner in
      let x = min(max(center.x + (corner.x - center.x) * margin, 0), 1)
      let y = min(max(center.y + (corner.y - center.y) * margin, 0), 1)

      return CIVector(
        x: image.extent.minX + x * image.extent.width,
        y: image.extent.minY + y * image.extent.height
      )
    }

    let cropped = image.applyingFilter("CIPerspectiveCorrection", parameters: [
      "inputTopLeft": vectors[0],
      "inputTopRight": vectors[1],
      "inputBottomRight": vectors[2],
      "inputBottomLeft": vectors[3]
    ])

    guard let colorSpace = CGColorSpace(name: CGColorSpace.sRGB) else {
      return false
    }

    let quality = CIImageRepresentationOption(rawValue: kCGImageDestinationLossyCompressionQuality as String)
    try CIContext().writeJPEGRepresentation(
      of: cropped,
      to: destination,
      colorSpace: colorSpace,
      options: [quality: 0.9]
    )

    return true
  }
}
