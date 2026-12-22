import Foundation

struct WidgetData: Decodable {
  struct Labels: Decodable {
    let title: String
    let notStarted: String
    let inProgress: String
    let completed: String
  }

  let date: String
  let status: String
  let progress: Int
  let streak: Int
  let streakValidUntil: String?
  let labels: Labels
  
  static func load() -> WidgetData? {
    guard
      let defaults = UserDefaults(suiteName: "group.com.juancastro.sudokuapp"),
      let json = defaults.string(forKey: "dailyWidgetData")
    else { return nil }

    return try? JSONDecoder().decode(WidgetData.self, from: Data(json.utf8))
  }
}

struct DailyState {
  enum Status {
    case notStarted, inProgress, completed
  }

  let title: String
  let message: String
  let status: Status
  let progress: Int
  let streak: Int

  init(data: WidgetData?, day: String) {
    guard let data else {
      self = .empty
      return
    }

    title = data.labels.title
    streak = day <= (data.streakValidUntil ?? "") ? data.streak : 0

    switch data.date == day ? data.status : "not_started" {
      case "completed":
        status = .completed
        message = data.labels.completed
        progress = 100
      case "in_progress":
        status = .inProgress
        message = data.labels.inProgress
        progress = data.progress
      default:
        status = .notStarted
        message = data.labels.notStarted
        progress = 0
    }
  }

  private init(title: String, message: String ) {
    self.title = title
    self.message = message
    status = .notStarted
    progress = 0
    streak = 0
  }

  static var empty: DailyState {
    isSpanish 
      ? DailyState(title: "Desafío diario", message: "Toca para jugar")
      : DailyState(title: "Daily challenge", message: "Tap to play")
  }
}

let isSpanish = Locale.preferredLanguages.first?.hasPrefix("es") ?? false

func dateKey(_ date: Date) -> String {
  let formatter = DateFormatter()
  formatter.calendar = Calendar(identifier: .gregorian)
  formatter.locale = Locale(identifier: "en_US_POSIX")
  formatter.dateFormat = "yyyy-MM-dd"
  return formatter.string(from: date)
}

