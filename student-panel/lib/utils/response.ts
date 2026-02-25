import { NextResponse } from 'next/server';

export const successResponse = (data: any, message: string = 'Success', status: number = 200) => {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
};

export const errorResponse = (message: string, status: number = 400, errors?: any) => {
  return NextResponse.json(
    {
      success: false,
      message,
      errors,
    },
    { status }
  );
};
