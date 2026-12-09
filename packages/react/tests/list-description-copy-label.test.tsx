import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ListDescriptionRow } from '../src/components/list-description/list-description.tsx';

const label = (html: string): string | undefined => /aria-label="([^"]*)"/.exec(html)?.[1];

void describe('ListDescriptionRow copyLabel (#103)', () => {
  void test('keeps "Copy <term>" by default, and "Copy" for a non-string term', () => {
    assert.equal(
      label(
        renderToStaticMarkup(
          <ListDescriptionRow term="Id" copyValue="a1">
            a1
          </ListDescriptionRow>,
        ),
      ),
      'Copy Id',
    );
    assert.equal(
      label(
        renderToStaticMarkup(
          <ListDescriptionRow term={<b>Id</b>} copyValue="a1">
            a1
          </ListDescriptionRow>,
        ),
      ),
      'Copy',
    );
  });

  void test('takes a string', () => {
    assert.equal(
      label(
        renderToStaticMarkup(
          <ListDescriptionRow term="Id" copyValue="a1" copyLabel="ID 복사">
            a1
          </ListDescriptionRow>,
        ),
      ),
      'ID 복사',
    );
  });

  void test('takes a function of the term', () => {
    assert.equal(
      label(
        renderToStaticMarkup(
          <ListDescriptionRow
            term="Id"
            copyValue="a1"
            copyLabel={(term) => `Copier ${typeof term === 'string' ? term : ''}`}
          >
            a1
          </ListDescriptionRow>,
        ),
      ),
      'Copier Id',
    );
  });
});
