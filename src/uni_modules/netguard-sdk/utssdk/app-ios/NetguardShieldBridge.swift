import Foundation

@objc public class NetguardShieldBridge: NSObject {
    @objc public static func initializeShield(_ appId: String) -> Int {
#if targetEnvironment(simulator)
        return -1
#else
        guard let instance = Shield.getInstance() else {
            return -1
        }

        let selector = NSSelectorFromString("Init:key:")
        guard instance.responds(to: selector) else {
            return -1
        }

        typealias InitFunc = @convention(c) (AnyObject, Selector, NSString?, NSString) -> NSInteger
        let method = instance.method(for: selector)
        let function = unsafeBitCast(method, to: InitFunc.self)
        return Int(function(instance, selector, nil, appId as NSString))
#endif
    }
}
