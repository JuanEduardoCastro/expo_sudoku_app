import SwiftUI
import WidgetKit

struct DailyEntry: TimelineEntry {
  let date: Date
  let state: DailyState
}

struct DailyProvider: TimelineProvider {
  func placeholder(in context: Context) -> DailyEntry {
    DailyEntry(date: Date(), state: .empty)
  }

  func getSnapshot(in context: Context, completion: @escaping (DailyEntry) -> Void) {
    completion(entry(for: Date(), data: WidgetData.load()))
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<DailyEntry>) -> Void) {
    let data = WidgetData.load()
    let calendar = Calendar.current
    let today = calendar.startOfDay(for: Date())
    let midnights = [1, 2].compactMap { calendar.date(byAdding: .day, value: $0, to: today) }
    let entries = ([Date()] + midnights).map { entry(for: $0, data: data) }

    completion(Timeline(entries: entries, policy: .atEnd))
  }

  private func entry(for date: Date, data: WidgetData?) -> DailyEntry {
    DailyEntry(date: date, state: DailyState(data: data, day: dateKey(date)))
  }
}

@main
struct DailyWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "DailyWidget", provider: DailyProvider()) { entry in
      DailyWidgetView(state: entry.state)
        .widgetBackground()
        .widgetURL(URL(string: "exposudokuapp://Daily"))
    }
    .configurationDisplayName(isSpanish ? "Desafío diario" : "Daily challenge")
    .description(
      isSpanish
        ? "Tu sudoku de hoy y tu racha."
        : "Today's sudoku and your streak."
    )
    .supportedFamilies([.systemSmall])
  }
}

extension View {
  @ViewBuilder
  func widgetBackground() -> some View {
    if #available(iOS 17.0, *) {
      containerBackground(for: .widget) { WidgetBackground() }
    } else {
      padding(16).background(WidgetBackground())
    }
  }
}

