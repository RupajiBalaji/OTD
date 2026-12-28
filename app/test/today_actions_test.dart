import 'package:fashion_companion_app/features/outfits/screens/today_planner.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  for (final platform in [TargetPlatform.android, TargetPlatform.iOS]) {
    testWidgets('Today actions on a narrow $platform screen', (tester) async {
      await tester.binding.setSurfaceSize(const Size(320, 640));
      addTearDown(() => tester.binding.setSurfaceSize(null));
      final choices = <String?>[];
      await tester.pumpWidget(MaterialApp(
        theme: ThemeData(platform: platform),
        home: Scaffold(
          body: MediaQuery(
            data: const MediaQueryData(textScaler: TextScaler.linear(1.5)),
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(40),
              child: TodayActions(onPlan: choices.add),
            ),
          ),
        ),
      ));
      expect(tester.takeException(), isNull);
      for (final label in ['Date night', 'Office meeting', 'Wedding', 'Airport', 'Choose a place']) {
        final target = find.text(label);
        expect(target, findsOneWidget);
        await tester.ensureVisible(target);
        await tester.pumpAndSettle();
        await tester.tap(target);
        await tester.pumpAndSettle();
      }
      expect(choices, ['Date', 'Work', 'Wedding', 'Travel', null]);
      expect(tester.takeException(), isNull);
    });
  }
}
