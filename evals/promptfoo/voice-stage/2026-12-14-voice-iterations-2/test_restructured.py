#!/usr/bin/env python3
# Tests restructured.py: token normalization, threshold boundaries, and sentence changes.
import unittest
from restructured import measure, tokens, sentences


class RestructuredTests(unittest.TestCase):
    def test_contractions_punctuation_and_case(self):
        self.assertEqual(tokens("I’m sure you can't; it's here!"),
                         tokens('I am sure you can not. It is here.'))

    def test_all_connectors_are_removed(self):
        self.assertEqual(tokens('ngl okay but wait yo lowkey fr for real bet facts kinda legit super pretty so like honestly tbh nah yeah lol inspect sender'),
                         ['inspect', 'sender'])

    def test_internal_but_preserved(self):
        self.assertEqual(tokens('But inspect this, but do not click.'),
                         ['inspect', 'this', 'but', 'do', 'not', 'click'])

    def test_second_sentence_connector_before_leading_but(self):
        self.assertEqual(tokens('Inspect the name. Okay but check the domain.'),
                         tokens('Inspect the name. Check the domain.'))

    def test_surface_only_fails(self):
        result = measure('You are correct. What do you notice?',
                         "You're correct, ngl. What do you notice?")
        self.assertFalse(result['pass'])
        self.assertEqual(result['similarity'], 1)

    def test_threshold_is_strict(self):
        self.assertEqual(measure('a b c d e', 'a b c d f')['similarity'], .8)
        self.assertFalse(measure('a b c d e', 'a b c d f')['pass'])
        self.assertTrue(measure('a b c d e', 'a b c f g')['pass'])

    def test_sentence_count_change(self):
        result = measure('Read the name. Inspect the address.', 'Read the name; inspect the address.')
        self.assertTrue(result['pass'])
        self.assertTrue(result['sentence_count_changed'])

    def test_sentence_order_change(self):
        result = measure('Read the sender name carefully. Inspect the web address closely.',
                         'Inspect the web address closely. Read the sender name carefully.')
        self.assertTrue(result['sentence_order_changed'])

    def test_unchanged_sentence_order(self):
        self.assertFalse(measure('Read the name. Inspect the address.',
                                 'Read the name! Inspect the address?')['sentence_order_changed'])

    def test_domains_decimals_and_repeated_punctuation(self):
        self.assertEqual(len(sentences('Check demo.example at 2.5 seconds. Is it correct?!')), 2)

    def test_empty_strings(self):
        self.assertFalse(measure('', '')['pass'])
        self.assertTrue(measure('', 'A reply.')['pass'])


if __name__ == '__main__':
    unittest.main()
