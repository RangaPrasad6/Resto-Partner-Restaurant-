import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:resto_partner/main.dart';

void main() {
  testWidgets('Partner dashboard renders and navigates to key screens', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const FlashootPartnerApp());

    // Home dashboard assertions
    expect(find.text('Hi,Harsha'), findsOneWidget);
    expect(find.text('Rs.2467.00'), findsOneWidget);
    expect(find.text('Status: Offline'), findsOneWidget);
    expect(find.text('My Bookings'), findsOneWidget);
    expect(find.text('Reviews'), findsOneWidget);
    expect(find.text('Music list'), findsOneWidget);
    expect(find.text('Community'), findsOneWidget);

    // Toggle online status
    await tester.tap(find.byType(Switch));
    await tester.pumpAndSettle();
    expect(find.text('Status: Online'), findsOneWidget);

    // Navigate to My Bookings
    await tester.tap(find.text('My Bookings'));
    await tester.pumpAndSettle();
    expect(find.text('Active Orders'), findsOneWidget);
    expect(find.text('Previous orders'), findsOneWidget);

    // Navigate to Calendar from My Bookings app bar
    await tester.tap(find.byIcon(Icons.calendar_month_outlined));
    await tester.pumpAndSettle();
    expect(find.text('Calendar'), findsOneWidget);
    expect(find.text('AUG, 2025'), findsOneWidget);

    final appBarBack = find.descendant(
      of: find.byType(AppBar),
      matching: find.byIcon(Icons.chevron_left_rounded),
    );

    // Return to Home
    await tester.tap(appBarBack);
    await tester.pumpAndSettle();
    await tester.tap(appBarBack);
    await tester.pumpAndSettle();

    // Navigate to Reviews
    await tester.tap(find.text('Reviews'));
    await tester.pumpAndSettle();
    expect(find.text('Total Reviews'), findsOneWidget);
    expect(find.text('114'), findsOneWidget);
    expect(find.text('4.5'), findsOneWidget);

    await tester.tap(appBarBack);
    await tester.pumpAndSettle();

    // Navigate to Music list and filter
    await tester.tap(find.text('Music list'));
    await tester.pumpAndSettle();
    expect(find.text('Sirra'), findsOneWidget);

    await tester.tap(find.byIcon(Icons.arrow_back_rounded));
    await tester.pumpAndSettle();

    // Navigate to Community and send a message
    await tester.tap(find.text('Community'));
    await tester.pumpAndSettle();
    expect(find.text('Welcome to Partner Community'), findsOneWidget);

    await tester.tap(appBarBack);
    await tester.pumpAndSettle();

    // Navigate to My Earnings
    await tester.tap(find.text('Rs.2467.00'));
    await tester.pumpAndSettle();
    expect(find.text('My Earnings'), findsOneWidget);
    expect(find.text('₹3578.89'), findsOneWidget);
  });
}
