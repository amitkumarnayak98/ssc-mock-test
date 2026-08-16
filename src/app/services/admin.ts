import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ExamMetadata {
  reasoning: number;
  english: number;
  maths: number;
  general_studies: number;
}

@Injectable({
  providedIn: 'root',
})
export class Admin {
  // Pointing to http://localhost:3000/api
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // 1. Fetch the current version numbers from the BFF
  getMetadata() {
    return this.http.get<ExamMetadata>(`${this.apiUrl}/metadata`, { withCredentials: true });
  }

  // 2. Update the version numbers safely via BFF
  updateMetadata(newMetadata: ExamMetadata) {
    return this.http.put(`${this.apiUrl}/metadata`, newMetadata, { withCredentials: true });
  }

  // 3. Save the actual 25-question JSON file safely via BFF
  saveExamSet(subject: string, version: number, examData: any) {
    return this.http.put(`${this.apiUrl}/exam/${subject}/${version}`, examData, {
      withCredentials: true,
    });
  }

  // private baseUrl = 'https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app';

  // constructor(private http: HttpClient) {}

  // // A secure helper method to wait for Firebase to initialize the session
  // private waitForUser() {
  //   return new Promise<any>((resolve, reject) => {
  //     const auth = getAuth();
  //     const unsubscribe = onAuthStateChanged(auth, (user) => {
  //       unsubscribe(); // Stop listening immediately after we get the answer
  //       if (user) {
  //         resolve(user);
  //       } else {
  //         reject(new Error('Admin is not authenticated'));
  //       }
  //     });
  //   });
  // }

  // // // 1. Fetch the current version numbers
  // // getMetadata() {
  // //   const auth = getAuth();
  // //   const user = auth.currentUser;

  // //   if (!user) {
  // //     throw new Error('Admin is not authenticated');
  // //   }

  // //   return from(user.getIdToken()).pipe(
  // //     switchMap((token) => {
  // //       return this.http.get<ExamMetadata>(`${this.baseUrl}/exam_metadata.json?auth=${token}`);
  // //     }),
  // //   );
  // // }

  // // // 2. Update the version numbers (We will use this after you submit 25 questions!)
  // // updateMetadata(newMetadata: ExamMetadata) {
  // //   const auth = getAuth();
  // //   const user = auth.currentUser;

  // //   return from(user!.getIdToken()).pipe(
  // //     switchMap((token) => {
  // //       return this.http.put(`${this.baseUrl}/exam_metadata.json?auth=${token}`, newMetadata);
  // //     }),
  // //   );
  // // }

  // // // 3. Save the actual 25-question JSON file to the database
  // // saveExamSet(subject: string, version: number, examData: any) {
  // //   const auth = getAuth();
  // //   const user = auth.currentUser;

  // //   return from(user!.getIdToken()).pipe(
  // //     switchMap((token) => {
  // //       // This creates the new node, e.g., /general_studies2.json
  // //       return this.http.put(`${this.baseUrl}/${subject}${version}.json?auth=${token}`, examData);
  // //     }),
  // //   );
  // // }

  // // 1. Fetch the current version numbers safely
  // getMetadata() {
  //   return from(this.waitForUser()).pipe(
  //     switchMap((user) => user.getIdToken()),
  //     switchMap((token) => {
  //       return this.http.get<ExamMetadata>(`${this.baseUrl}/exam_metadata.json?auth=${token}`);
  //     }),
  //   );
  // }

  // // 2. Update the version numbers safely
  // updateMetadata(newMetadata: ExamMetadata) {
  //   return from(this.waitForUser()).pipe(
  //     switchMap((user) => user.getIdToken()),
  //     switchMap((token) => {
  //       return this.http.put(`${this.baseUrl}/exam_metadata.json?auth=${token}`, newMetadata);
  //     }),
  //   );
  // }

  // // 3. Save the actual 25-question JSON file safely
  // saveExamSet(subject: string, version: number, examData: any) {
  //   return from(this.waitForUser()).pipe(
  //     switchMap((user) => user.getIdToken()),
  //     switchMap((token) => {
  //       return this.http.put(`${this.baseUrl}/${subject}${version}.json?auth=${token}`, examData);
  //     }),
  //   );
  // }
}
