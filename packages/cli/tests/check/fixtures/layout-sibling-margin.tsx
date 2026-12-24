import { Card, CardBody, cn } from '@caustic-ui/react';

export function Margins() {
  return (
    <Card>
      <CardBody>
        <div className="mt-16 mb-8 ml-4 mr-12 ms-8 me-8">bad margins</div>
        <div className="space-x-8 space-y-16">bad space</div>
        <div className="border-t border-border-subtle mt-24 pt-12">mismatching band</div>
        <div className="mt-24 pt-24">missing border-t</div>
        <div className="m-0 mx-0 my-0 mt-auto ms-auto mx-auto">allowed resets and auto</div>
        <div className="-mx-16 -mb-4 -mt-2 -mr-4 -ms-4">allowed negative bleeds</div>
        <div className="border-t border-border-subtle mt-24 pt-24">allowed symmetric band</div>
        <div className={cn('border-t pt-16', 'mt-16')}>allowed symmetric band via cn</div>
        <div className="my-widget mr-custom">non-spacing class names</div>
        <div className="[&>[data-slot=menu-icon]]:mt-2">a Caustic part, which css-component-override reports</div>
        <div className="[&>p]:mt-8">the children of the app</div>
      </CardBody>
    </Card>
  );
}
