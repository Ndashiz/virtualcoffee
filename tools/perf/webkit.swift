/* One visit in WebKit, for visite.mjs: its arguments are the address, a script for the start of
   the page, and what to read once VC.perf.fps is there. Nothing kept from one visit to the next. */
import Cocoa
import WebKit
let A = CommandLine.arguments, app = NSApplication.shared
app.setActivationPolicy(.accessory)
let conf = WKWebViewConfiguration()
conf.preferences.inactiveSchedulingPolicy = .none
conf.websiteDataStore = .nonPersistent()
conf.userContentController.addUserScript(WKUserScript(source: A[2], injectionTime: .atDocumentStart, forMainFrameOnly: true))
let size = NSRect(x: 0, y: 0, width: 1440, height: 900), view = WKWebView(frame: size, configuration: conf)
let win = NSWindow(contentRect: size.offsetBy(dx: -1434, dy: 0), styleMask: [.borderless], backing: .buffered, defer: false)
win.contentView = view
win.level = .floating
win.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary, .stationary]
win.orderFrontRegardless()
view.load(URLRequest(url: URL(string: A[1])!))
var n = 0
Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { _ in
  n += 1
  view.evaluateJavaScript("window.VC&&VC.perf&&VC.perf.fps?" + A[3] + ":''") { r, _ in
    if let s = r as? String, !s.isEmpty { print(s); exit(0) }
    if n > 240 { print("{\"t\":{},\"programs\":0}"); exit(0) }
  }
}
app.run()
