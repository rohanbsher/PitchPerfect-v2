//
//  PitchDetectorModule.m
//  PitchPerfectv2
//
//  Objective-C bridge to expose Swift PitchDetectorModule to React Native
//

#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(PitchDetectorModule, RCTEventEmitter)

RCT_EXTERN_METHOD(requestPermissions:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(startPitchDetection:(RCTResponseSenderBlock)callback)

RCT_EXTERN_METHOD(stopPitchDetection)

@end
