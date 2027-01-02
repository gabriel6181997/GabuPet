import ExpoModulesCore

public final class DocumentCropperModule: Module {
  public func definition() -> ModuleDefinition {
    Name("DocumentCropper")

    // 紙が見つからないときは nil を返し、アプリは元の写真をそのまま使う
    AsyncFunction("cropAsync") { (source: URL) -> String? in
      let path = FileSystemUtilities.generatePathInCache(self.appContext, in: "DocumentCropper", extension: ".jpg")
      let destination = URL(fileURLWithPath: path)

      return try DocumentCropper.crop(source: source, destination: destination) ? destination.absoluteString : nil
    }
  }
}
