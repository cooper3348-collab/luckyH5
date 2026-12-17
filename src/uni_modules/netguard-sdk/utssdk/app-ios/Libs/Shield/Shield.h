//
//  shield.h
//  shield
//
//  Created by Liu Hang on 2023-05-30.
//

#import <Foundation/Foundation.h>

@interface Shield : NSObject

+ (instancetype)getInstance;
- (NSInteger)Init:(NSString *)host key:(NSString *)key;

@end
