import ExpoModulesCore
import WidgetKit

public final class DailyWidgetModule: Module {
  private static let appGroup = "group.com.juancastro.sudokuapp"
  private static let dataKey = "dailyWidgetData"

  public func definition() -> ModuleDefinition {
    Name("DailyWidget")

    AsyncFunction("setData") { (json: String) in 
      guard let defaults = UserDefaults(suiteName: Self.appGroup) else {
        throw AppGroupUnavailableException()
      }
      defaults.set(json, forKey: Self.dataKey)
      WidgetCenter.shared.reloadAllTimelines()
    }
  }
}

internal final class AppGroupUnavailableException: Exception, @unchecked Sendable {
  override var reason: String {
     "The App Group is not available"
  }
}